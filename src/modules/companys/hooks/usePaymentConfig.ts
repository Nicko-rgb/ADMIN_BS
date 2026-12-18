import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import toast from '../../../shared/utils/toast';
import PaymentConfigService from '../service/paymentConfigService';
import { handleApiError } from '../../../shared/utils/errorHandler';
import { useTenantStore, useTenantTree } from '../../../shared/store/tenantStore';
import { useCatalogActive } from '../../../shared/hooks/useCatalogActive';
import type { PaymentType } from '../../../shared/interfaces/catalog.interface';
import type {
    PaymentConfigBranch,
    PaymentConfigCompany,
    PaymentConfigDetail,
    PaymentConfigErrorStatus,
    PaymentFormState,
    PaymentTypeGroup,
    PaymentTypeItem,
} from '../interfaces/paymentConfig.interface';

const EMPTY_DETAIL: PaymentConfigDetail = { types: [], accounts: [], mpAccount: null };

const isMercadoPago = (provider: string | null) => (provider ?? '').trim().toLowerCase() === 'mercado pago';

/**
 * Configuración de pagos: empresa por `?tenant=&company=` (o `&branch=`), sus sucursales en alcance
 * y, de la sucursal seleccionada (la de la URL o la primera), sus tipos de pago, cuentas manuales y
 * Mercado Pago en una sola carga. Los tipos se cachean por país.
 */
const usePaymentConfig = (enabled = true) => {
    const [searchParams] = useSearchParams();
    const tenantId = searchParams.get('tenant');
    const entityPublicId = searchParams.get('company') ?? searchParams.get('branch');

    const { countries, isLoadingCountries, loadCountries } = useCatalogActive();
    const { companies, isLoading: isTreeLoading, error: treeError } = useTenantTree(enabled ? tenantId : null);
    const loadTree = useTenantStore((state) => state.loadTree);

    const [selectedBranchId, setSelectedBranchId] = useState<string | null>(null);
    const [detail, setDetail] = useState<PaymentConfigDetail>(EMPTY_DETAIL);
    const [isDetailLoading, setIsDetailLoading] = useState(true);
    const [isTreeOpen, setIsTreeOpen] = useState(true);
    const [paymentForm, setPaymentForm] = useState<PaymentFormState | null>(null);
    const typesCache = useRef(new Map<number, PaymentType[]>());

    // Con inactivos: una sucursal puede estar en un país desactivado del catálogo.
    useEffect(() => {
        if (enabled) void loadCountries(true);
    }, [enabled, loadCountries]);

    // `entityPublicId` puede ser empresa o sucursal: si es sucursal, se resuelve la empresa que la contiene.
    const companyNode = useMemo(
        () => companies.find((item) => item.publicId === entityPublicId)
            ?? companies.find((item) => item.sucursales.some((branch) => branch.publicId === entityPublicId))
            ?? null,
        [companies, entityPublicId],
    );
    const scopedBranch = companyNode?.sucursales.find((branch) => branch.publicId === entityPublicId) ?? null;
    const hasAccess = scopedBranch ? scopedBranch.access : companyNode?.access ?? false;

    const countryById = useMemo(() => new Map(countries.map((country) => [country.id, country])), [countries]);

    const company = useMemo<PaymentConfigCompany | null>(() => {
        if (!companyNode || !hasAccess) return null;
        const country = countryById.get(companyNode.countryId);
        return {
            publicId: companyNode.publicId,
            name: companyNode.name,
            country: { name: country?.country ?? '', flagUrl: country?.flagUrl ?? '' },
        };
    }, [companyNode, hasAccess, countryById]);

    const branches = useMemo<PaymentConfigBranch[]>(() => (company ? companyNode?.sucursales ?? [] : [])
        .filter((branch) => branch.access)
        .map((branch) => {
            const country = countryById.get(branch.countryId);
            return {
                publicId: branch.publicId,
                name: branch.name,
                address: branch.address,
                countryId: branch.countryId,
                countryName: country?.country ?? '',
                status: branch.status,
                supportsMercadoPago: country?.isoCountry === 'PE',
            };
        }), [company, companyNode, countryById]);

    const selectedBranch = branches.find((branch) => branch.publicId === (selectedBranchId ?? entityPublicId)) ?? branches[0] ?? null;
    const branchId = selectedBranch?.publicId;
    const countryId = selectedBranch?.countryId;
    const supportsMercadoPago = selectedBranch?.supportsMercadoPago ?? false;

    useEffect(() => {
        if (!enabled || !branchId || !countryId) return;
        let active = true;

        const fetchTypes = async () => {
            const cached = typesCache.current.get(countryId);
            if (cached) return cached;
            const types = await PaymentConfigService.listPaymentTypesByCountry(countryId);
            typesCache.current.set(countryId, types);
            return types;
        };

        const load = async () => {
            setDetail(EMPTY_DETAIL);
            setIsDetailLoading(true);
            try {
                const [types, accounts, mpAccount] = await Promise.all([
                    fetchTypes(),
                    PaymentConfigService.listManualAccounts(branchId),
                    supportsMercadoPago ? PaymentConfigService.getMercadoPagoStatus(branchId) : null,
                ]);
                if (active) setDetail({ types, accounts, mpAccount });
            } catch {
                // Sin datos, la página muestra que no hay tipos de pago.
            } finally {
                if (active) setIsDetailLoading(false);
            }
        };

        void load();
        return () => { active = false; };
    }, [enabled, branchId, countryId, supportsMercadoPago]);

    const paymentGroups = useMemo<PaymentTypeGroup[]>(() => {
        const groups = new Map<string, PaymentTypeItem[]>();
        detail.types.forEach((type) => {
            const account = detail.accounts.find((item) => item.paymentTypeId === type.id) ?? null;
            const usesMercadoPago = isMercadoPago(type.provider);
            const item: PaymentTypeItem = {
                type,
                account,
                usesMercadoPago,
                isCash: type.code.trim().toUpperCase() === 'CASH',
                isConnected: usesMercadoPago ? Boolean(detail.mpAccount?.connected) : Boolean(account?.isActive),
            };
            groups.set(type.category, [...(groups.get(type.category) ?? []), item]);
        });
        return [...groups.entries()].map(([category, items]) => ({ category, items }));
    }, [detail]);

    const isMissingCompany = enabled && !entityPublicId;
    const isCompanyLoading = enabled && !isMissingCompany && (isTreeLoading || isLoadingCountries);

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

    const retry = useCallback(() => {
        if (tenantId) void loadTree(tenantId, true);
    }, [tenantId, loadTree]);

    // Refresco sin pantalla de carga tras guardar desde un modal.
    const reloadManualAccounts = useCallback(async () => {
        if (!branchId) return;
        try {
            const accounts = await PaymentConfigService.listManualAccounts(branchId);
            setDetail((current) => ({ ...current, accounts }));
        } catch (err) {
            toast.error(handleApiError(err));
        }
    }, [branchId]);

    const reloadMercadoPago = useCallback(async () => {
        if (!branchId) return;
        try {
            const mpAccount = await PaymentConfigService.getMercadoPagoStatus(branchId);
            setDetail((current) => ({ ...current, mpAccount }));
        } catch (err) {
            toast.error(handleApiError(err));
        }
    }, [branchId]);

    const selectBranch = (branch: PaymentConfigBranch) => setSelectedBranchId(branch.publicId);
    const toggleTree = () => setIsTreeOpen((open) => !open);
    const openForm = (item: PaymentTypeItem) => setPaymentForm((previous) => ({ item, isOpen: true, key: (previous?.key ?? 0) + 1 }));
    const closeForm = () => setPaymentForm((form) => form && { ...form, isOpen: false });

    return {
        tenantId,
        company,
        branches,
        selectedBranch,
        selectBranch,
        isCompanyLoading,
        errorStatus,
        errorMessage,
        retry,
        detail,
        isDetailLoading,
        paymentGroups,
        reloadManualAccounts,
        reloadMercadoPago,
        isTreeOpen,
        toggleTree,
        paymentForm,
        openForm,
        closeForm,
    };
};

export default usePaymentConfig;
