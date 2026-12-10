import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { isAxiosError } from 'axios';
import { handleApiError } from '../../../shared/utils/errorHandler';
import { trimValues } from '../../../shared/utils/forms';
import toast from '../../../shared/utils/toast';
import { usePlanUsage } from '../../saas/hooks/usePlanUsage';
import { usePermission } from '../../../shared/hooks/usePermission';
import { hasPlanRoom } from '../../saas/utils/planUsage';
import CompanyService from '../service/companyService';
import SucursalService from '../service/sucursalService';
import SubscriptionService from '../../saas/service/subscriptionService';
import { COMPANY_REQUIRED_FIELDS, EMPTY_COMPANY_FORM } from '../utils/tenantForm';
import useTenantForm from './useTenantForm';
import type { CompanyDetail, CompanySubsidiary } from '../interfaces/company.interface';
import { refreshTenantTrees } from '../../../shared/store/tenantStore';
import { usePageTour } from '../../../shared/hooks/usePageTour';
import { companyTours } from '../tours';
import { useHashModal } from './useHashModal';

const COMPANY_MODALS = ['sucursal-register'] as const;

export type CompanyErrorStatus = 'not_found' | 'forbidden' | 'unknown';

// El detalle y las sucursales se consultan de manera independiente.
export const useCompany = () => {
    const { publicId } = useParams<{ publicId: string }>();
    const navigate = useNavigate();
    const can = usePermission();

    const [company, setCompany] = useState<CompanyDetail | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [errorStatus, setErrorStatus] = useState<CompanyErrorStatus | null>(null);
    const [errorMessage, setErrorMessage] = useState('');
    const [reloadToken, setReloadToken] = useState(0);
    const [subsidiaries, setSubsidiaries] = useState<CompanySubsidiary[]>([]);
    const [branchesStatus, setBranchesStatus] = useState<'loading' | 'ready' | 'error'>('loading');
    const [isSyncingPayment, setIsSyncingPayment] = useState(false);

    useEffect(() => {
        if (!publicId) return;
        let active = true;

        const fetchCompany = async () => {
            setIsLoading(true);
            setErrorStatus(null);
            try {
                const data = await CompanyService.getByPublicId(publicId);
                if (active) setCompany(data);
            } catch (err) {
                if (!active) return;
                const status = isAxiosError(err) ? err.response?.status : undefined;
                setErrorStatus(status === 404 ? 'not_found' : status === 403 ? 'forbidden' : 'unknown');
                setErrorMessage(handleApiError(err));
            } finally {
                if (active) setIsLoading(false);
            }
        };

        fetchCompany();

        const fetchBranches = async () => {
            setBranchesStatus('loading');
            setSubsidiaries([]);
            try {
                const data = await SucursalService.listByCompany(publicId);
                if (active) { setSubsidiaries(data); setBranchesStatus('ready'); }
            } catch { if (active) setBranchesStatus('error'); }
        };
        void fetchBranches();

        return () => { active = false; };
    }, [publicId, reloadToken]);

    const { planUsage, reloadPlanUsage } = usePlanUsage(company?.tenantId);
    const companyUsage = planUsage?.companyUsage.find((item) => item.publicId === company?.publicId);

    const reload = () => {
        setReloadToken((token) => token + 1);
        reloadPlanUsage();
    };

    // Edición de empresa ────────────────────────────────────────────────────────────────────
    const { preload, isValid: isCompanyEditValid, errors: companyEditErrors, ...companyEditFields } = useTenantForm(EMPTY_COMPANY_FORM, COMPANY_REQUIRED_FIELDS);
    const [isEditCompanyOpen, setIsEditCompanyOpen] = useState(false);
    const { activeModal, openModal, closeModal: closeRegisterSucursal } = useHashModal(COMPANY_MODALS);
    const isRegisterSucursalOpen = activeModal === 'sucursal-register' && hasPlanRoom(companyUsage?.subsidiaries);
    const [isSavingCompany, setIsSavingCompany] = useState(false);

    // Los errores por campo recién se pintan cuando se intenta guardar con el form incompleto.
    const [showCompanyEditErrors, setShowCompanyEditErrors] = useState(false);

    const openEditCompany = () => {
        if (!company) return;
        setShowCompanyEditErrors(false);
        preload(
            {
                name: company.name,
                document: company.document,
                country_id: company.country?.id ?? 0,
                ubigeo_id: company.ubigeo?.id ?? 0,
                address: company.address,
                phone_cell: company.phoneCell,
                phone: company.phone ?? '',
            },
            { departmentId: company.ubigeo?.departmentId ?? 0, provinceId: company.ubigeo?.provinceId ?? 0 },
        );
        setIsEditCompanyOpen(true);
    };

    const closeEditCompany = () => setIsEditCompanyOpen(false);

    const handleSubmitCompanyEdit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!publicId) return;

        if (!isCompanyEditValid) {
            setShowCompanyEditErrors(true);
            toast.error('Completa los campos obligatorios para continuar');
            return;
        }

        setIsSavingCompany(true);
        try {
            const payload = trimValues(companyEditFields.form);
            const result = await CompanyService.updateByPublicId(publicId, payload);
            setCompany(result.data);
            refreshTenantTrees();
            toast.success(result.message);
            closeEditCompany();
        } catch (err) {
            toast.error(handleApiError(err));
        } finally {
            setIsSavingCompany(false);
        }
    };

    const openRegisterSucursal = () => {
        if (!hasPlanRoom(companyUsage?.subsidiaries)) {
            return toast.warning('Alcanzaste el límite de tu plan para registrar sucursales, actualiza de plan.', { duration: 5000 });
        }
        openModal('sucursal-register');
    };

    // Relee de MercadoPago el pago de una empresa que quedó pendiente.
    const syncPayment = async () => {
        if (!publicId) return;
        setIsSyncingPayment(true);
        try {
            const res = await SubscriptionService.syncWithGateway(publicId);
            toast.success(res.message);
            reload();
        } catch (err) {
            toast.error(handleApiError(err));
        } finally {
            setIsSyncingPayment(false);
        }
    };

    const tenantQuery = `tenant=${company?.tenantId}`;
    const goToPayments = () => navigate(`/company/payments/config?${tenantQuery}&company=${company?.publicId}`);
    const goToSubscription = () => navigate(`/suscriptions?${tenantQuery}`);
    const goToUsers = () => navigate(`/users?${tenantQuery}`);
    const goToSucursal = (sucursalPublicId: string) => navigate(`/company/sucursal/${sucursalPublicId}`);

    usePageTour('page_company', companyTours.page_company, !isLoading && company !== null && branchesStatus !== 'loading' && !activeModal && !isEditCompanyOpen);

    return {
        company,
        goToPayments,
        goToSubscription,
        goToUsers,
        goToSucursal,
        subsidiaries,
        branchesStatus,
        canViewUsers: can('user.view'),
        canViewSubscription: can('system.full_access'),
        canSyncPayment: can('system.full_access') && company?.isEnabled === 'P',
        isSyncingPayment,
        syncPayment,
        isLoading,
        errorStatus,
        errorMessage,
        retry: reload,
        planUsage,
        companyUsage,

        isEditCompanyOpen,
        openEditCompany,
        closeEditCompany,
        isSavingCompany,
        handleSubmitCompanyEdit,
        companyEditProps: {
            ...companyEditFields,
            errors: showCompanyEditErrors ? companyEditErrors : {},
        },

        openRegisterSucursal,

        isRegisterSucursalOpen,
        closeRegisterSucursal,
    };
};

export default useCompany;
