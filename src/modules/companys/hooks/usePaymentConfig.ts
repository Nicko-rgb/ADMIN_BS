import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import PaymentConfigService from '../service/paymentConfigService';
import { handleApiError } from '../../../shared/utils/errorHandler';
import { useTenantStore, useTenantTree } from '../../../shared/store/tenantStore';
import { useCatalogActive } from '../../../shared/hooks/useCatalogActive';
import type { PaymentType } from '../../../shared/interfaces/catalog.interface';
import type {
    ManualPaymentAccount,
    MercadoPagoStatus,
    PaymentConfigBranch,
    PaymentConfigCompany,
    PaymentConfigErrorStatus,
    PaymentConfigStatus,
    PaymentTypesStatus,
} from '../interfaces/paymentConfig.interface';

/**
 * Estado de Configuración de pagos:
 *   1. Empresa (por `?tenant=tenantId&company=publicId` o `&branch=publicId`).
 *   2. Sus sucursales — nodos del árbol compartido de `tenantStore`.
 *   3. Tipos de pago del país de la sucursal seleccionada.
 *
 * El catálogo de tipos se cachea en memoria por `countryId`: dos sucursales
 * del mismo país comparten la respuesta y no vuelven a golpear el backend.
 * Cada request de tipos lleva un id para descartar respuestas viejas cuando
 * el usuario cambia de sucursal antes de que termine la anterior.
 *
 * `enabled` permite no pedir nada cuando el usuario no tiene el permiso de la
 * pantalla (la página muestra ForbiddenScreen).
 */
const usePaymentConfig = (enabled = true) => {
    const [searchParams] = useSearchParams();
    const tenantId = searchParams.get('tenant');
    const entityPublicId = searchParams.get('company') ?? searchParams.get('branch');

    const { countries, loadCountries } = useCatalogActive();

    const { companies, isLoading: isTreeLoading, error: treeError } = useTenantTree(enabled ? tenantId : null);
    const loadTree = useTenantStore((state) => state.loadTree);

    const [selectedBranchPublicId, setSelectedBranchPublicId] = useState<string | null>(null);
    const [paymentTypes, setPaymentTypes] = useState<PaymentType[]>([]);
    const [typesStatus, setTypesStatus] = useState<PaymentTypesStatus>('idle');
    const [typesError, setTypesError] = useState('');

    // Cuenta de Mercado Pago de la sucursal seleccionada.
    const [mpAccount, setMpAccount] = useState<MercadoPagoStatus | null>(null);
    const [mpStatus, setMpStatus] = useState<PaymentConfigStatus>('idle');
    const [mpError, setMpError] = useState('');

    const [manualAccounts, setManualAccounts] = useState<ManualPaymentAccount[]>([]);
    const [accountsStatus, setAccountsStatus] = useState<PaymentConfigStatus>('idle');
    const [accountsError, setAccountsError] = useState('');
    const [accountsReload, setAccountsReload] = useState(0);

    useEffect(() => {
        if (!enabled || !selectedBranchPublicId) return;
        let active = true;
        const load = async () => {
            setAccountsStatus('loading');
            setAccountsError('');
            setManualAccounts([]);
            try {
                const accounts = await PaymentConfigService.listManualAccounts(selectedBranchPublicId);
                if (!active) return;
                setManualAccounts(accounts);
                setAccountsStatus('ready');
            } catch (err) {
                if (!active) return;
                setAccountsStatus('error');
                setAccountsError(handleApiError(err));
            }
        };
        void load();
        return () => { active = false; };
    }, [enabled, selectedBranchPublicId, accountsReload]);
    const reloadManualAccounts = useCallback(() => setAccountsReload((value) => value + 1), []);

    const typesCache = useRef(new Map<number, PaymentType[]>());
    const typesRequestId = useRef(0);
    const mpRequestId = useRef(0);
    const preselectedBranchId = useRef<string | null>(null);

    // Incluye países inactivos para resolver sucursales existentes y su soporte de
    // Mercado Pago. El hook comparte la caché de esta modalidad entre pantallas.
    useEffect(() => {
        if (enabled) void loadCountries(true);
    }, [enabled, loadCountries]);

    // `entityPublicId` puede ser una empresa o una sucursal: si es sucursal, se resuelve la empresa que la contiene.
    const companyNode = useMemo(
        () => companies.find((item) => item.publicId === entityPublicId)
            ?? companies.find((item) => item.sucursales.some((branch) => branch.publicId === entityPublicId))
            ?? null,
        [companies, entityPublicId],
    );

    // Entrando por sucursal, el acceso que cuenta es el de esa sucursal.
    const scopedBranch = companyNode?.sucursales.find((branch) => branch.publicId === entityPublicId) ?? null;
    const hasAccess = scopedBranch ? scopedBranch.access : companyNode?.access ?? false;

    const loadTypes = useCallback(async (countryId: number, force = false) => {
        const cached = typesCache.current.get(countryId);
        if (cached && !force) {
            setPaymentTypes(cached);
            setTypesStatus('ready');
            setTypesError('');
            return;
        }

        const requestId = typesRequestId.current + 1;
        typesRequestId.current = requestId;
        setTypesStatus('loading');
        setTypesError('');

        try {
            const data = await PaymentConfigService.listPaymentTypesByCountry(countryId);
            if (requestId !== typesRequestId.current) return;
            typesCache.current.set(countryId, data);
            setPaymentTypes(data);
            setTypesStatus('ready');
        } catch (err) {
            if (requestId !== typesRequestId.current) return;
            setPaymentTypes([]);
            setTypesStatus('error');
            setTypesError(handleApiError(err));
        }
    }, []);

    const loadMercadoPagoStatus = useCallback(async (branchPublicId: string) => {
        const requestId = mpRequestId.current + 1;
        mpRequestId.current = requestId;
        setMpStatus('loading');
        setMpError('');

        try {
            const account = await PaymentConfigService.getMercadoPagoStatus(branchPublicId);
            if (requestId !== mpRequestId.current) return;
            setMpAccount(account);
            setMpStatus('ready');
        } catch (err) {
            if (requestId !== mpRequestId.current) return;
            setMpAccount(null);
            setMpStatus('error');
            setMpError(handleApiError(err));
        }
    }, []);

    const selectBranch = useCallback((branch: PaymentConfigBranch) => {
        setSelectedBranchPublicId(branch.publicId);
        if (branch.publicId !== selectedBranchPublicId) {
            setManualAccounts([]);
            setAccountsStatus('loading');
            setAccountsError('');
        }
        setTypesError('');
        // El estado de la sucursal anterior no debe verse mientras carga la nueva.
        setMpAccount(null);
        setMpStatus(branch.supportsMercadoPago ? 'loading' : 'idle');
        setMpError('');

        if (branch.countryId == null) {
            typesRequestId.current += 1;
            setPaymentTypes([]);
            setTypesStatus('no_country');
            return;
        }

        void loadTypes(branch.countryId);
    }, [loadTypes, selectedBranchPublicId]);

    const countryById = useMemo(
        () => new Map(countries.map((country) => [country.id, country])),
        [countries],
    );

    const company = useMemo<PaymentConfigCompany | null>(() => {
        if (!companyNode || !hasAccess) return null;
        const country = companyNode.countryId != null ? countryById.get(companyNode.countryId) : undefined;
        return {
            publicId: companyNode.publicId,
            name: companyNode.name,
            country: country ? { name: country.country, flagUrl: country.flagUrl } : null,
        };
    }, [companyNode, hasAccess, countryById]);

    // Solo sucursales en alcance: las que el backend marca `access: false` no se listan.
    const branchNodes = useMemo<PaymentConfigBranch[]>(() => (hasAccess ? companyNode?.sucursales ?? [] : [])
        .filter((branch) => branch.access)
        .map((branch) => {
            const country = branch.countryId != null ? countryById.get(branch.countryId) : undefined;
            return {
                publicId: branch.publicId,
                name: branch.name,
                address: branch.address,
                countryId: branch.countryId,
                status: branch.status,
                countryName: country?.country ?? null,
                countryFlagUrl: country?.flagUrl ?? null,
                supportsMercadoPago: country?.isoCountry === 'PE',
            };
        }), [companyNode, hasAccess, countryById]);

    const selectedBranch = useMemo(
        () => branchNodes.find((branch) => branch.publicId === selectedBranchPublicId) ?? null,
        [branchNodes, selectedBranchPublicId],
    );

    const selectedSupportsMercadoPago = selectedBranch?.supportsMercadoPago ?? false;

    // Entrando por sucursal (`?branch=`), queda seleccionada al cargar el árbol.
    const branchToPreselect = branchNodes.find((branch) => branch.publicId === entityPublicId);
    useEffect(() => {
        if (!branchToPreselect || countries.length === 0 || preselectedBranchId.current === branchToPreselect.publicId) return;
        preselectedBranchId.current = branchToPreselect.publicId;

        const preselect = async () => {
            selectBranch(branchToPreselect);
        };

        void preselect();
    }, [branchToPreselect, countries.length, selectBranch]);

    // Mercado Pago solo existe en Perú: para el resto de sucursales no se pide estado.
    useEffect(() => {
        if (!enabled || !selectedBranchPublicId || !selectedSupportsMercadoPago) return;

        const load = async () => {
            await loadMercadoPagoStatus(selectedBranchPublicId);
        };

        void load();
    }, [enabled, selectedBranchPublicId, selectedSupportsMercadoPago, loadMercadoPagoStatus]);

    const isMissingCompany = enabled && !entityPublicId;
    const isCompanyLoading = enabled && !isMissingCompany && isTreeLoading;

    const errorStatus: PaymentConfigErrorStatus | null = !enabled || isCompanyLoading ? null
        : isMissingCompany ? 'not_found'
            : treeError && !companies.length ? 'unknown'
                : !companyNode ? 'not_found'
                    : !hasAccess ? 'forbidden'
                        : null;

    const errorMessage = errorStatus === 'unknown' ? treeError
        : errorStatus === 'forbidden' ? (scopedBranch ? 'No tienes acceso a esta sucursal.' : 'No tienes acceso a esta empresa.')
            : errorStatus === 'not_found' ? (isMissingCompany ? 'No se indicó la empresa a configurar.' : 'La empresa que buscas no existe.')
                : '';

    const branchesStatus: PaymentConfigStatus = !enabled ? 'idle'
        : isCompanyLoading ? 'loading'
            : errorStatus === 'unknown' ? 'error'
                : errorStatus ? 'idle'
                    : 'ready';

    const retry = useCallback(() => {
        if (tenantId) void loadTree(tenantId, true);
    }, [tenantId, loadTree]);

    const retryTypes = useCallback(() => {
        if (selectedBranch?.countryId == null) return;
        void loadTypes(selectedBranch.countryId, true);
    }, [selectedBranch, loadTypes]);

    const reloadMercadoPago = useCallback(() => {
        if (selectedBranchPublicId && selectedSupportsMercadoPago) {
            void loadMercadoPagoStatus(selectedBranchPublicId);
        }
    }, [selectedBranchPublicId, selectedSupportsMercadoPago, loadMercadoPagoStatus]);

    return {
        manualAccounts, accountsStatus, accountsError, reloadManualAccounts,
        entityPublicId,
        tenantId,
        company,
        branches: branchNodes,
        isCompanyLoading,
        errorStatus,
        errorMessage,
        branchesStatus,
        branchesError: treeError,
        selectedBranch,
        selectBranch,
        paymentTypes,
        typesStatus,
        typesError,
        mpAccount,
        mpStatus,
        mpError,
        reloadMercadoPago,
        retry,
        retryTypes,
    };
};

export default usePaymentConfig;
