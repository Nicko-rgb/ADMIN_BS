import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useParams } from 'react-router-dom';
import { isAxiosError } from 'axios';
import { handleApiError } from '../../../shared/utils/errorHandler';
import { trimValues } from '../../../shared/utils/trimValues';
import toast from '../../../shared/utils/toast';
import { usePlanUsage } from '../../saas/hooks/usePlanUsage';
import { hasPlanRoom } from '../../saas/utils/planUsage';
import CompanyService from '../service/companyService';
import SucursalService from '../service/sucursalService';
import UserService from '../../users/service/userService';
import { usePermission } from '../../../shared/hooks/usePermission';
import { useSessionStore } from '../../../shared/store/sessionStore';
import { ROLE_MANAGE_PERMISSIONS } from '../../../shared/utils/userConstants';
import type { UserFormTarget } from '../../../shared/interfaces/user.interface';
import { COMPANY_REQUIRED_FIELDS, EMPTY_COMPANY_FORM } from '../utils/tenantForm';
import useTenantForm from './useTenantForm';
import type { CompanyDetail, CompanySubsidiary, CompanyUser } from '../interfaces/company.interface';

export type CompanyErrorStatus = 'not_found' | 'forbidden' | 'unknown';

// El detalle, las sucursales y los usuarios se consultan de manera independiente.
export const useCompany = () => {
    const { publicId } = useParams<{ publicId: string }>();

    const [company, setCompany] = useState<CompanyDetail | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [errorStatus, setErrorStatus] = useState<CompanyErrorStatus | null>(null);
    const [errorMessage, setErrorMessage] = useState('');
    const [reloadToken, setReloadToken] = useState(0);
    const [subsidiaries, setSubsidiaries] = useState<CompanySubsidiary[]>([]);
    const [users, setUsers] = useState<CompanyUser[]>([]);
    const [branchesStatus, setBranchesStatus] = useState<'loading' | 'ready' | 'error'>('loading');
    const [usersStatus, setUsersStatus] = useState<'loading' | 'ready' | 'error'>('loading');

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
        const fetchUsers = async () => {
            setUsersStatus('loading');
            setUsers([]);
            try {
                const data = await UserService.listByCompany(publicId);
                if (active) { setUsers(data); setUsersStatus('ready'); }
            } catch { if (active) setUsersStatus('error'); }
        };
        void fetchBranches();
        void fetchUsers();

        return () => { active = false; };
    }, [publicId, reloadToken]);

    const { planUsage, notificationsTier, reloadPlanUsage } = usePlanUsage(company?.publicId);

    const reload = () => {
        setReloadToken((token) => token + 1);
        reloadPlanUsage();
    };

    // Edición de empresa ────────────────────────────────────────────────────────────────────
    const { preload, isValid: isCompanyEditValid, errors: companyEditErrors, ...companyEditFields } = useTenantForm(EMPTY_COMPANY_FORM, COMPANY_REQUIRED_FIELDS);
    const [isEditCompanyOpen, setIsEditCompanyOpen] = useState(false);
    const [isRegisterSucursalOpen, setIsRegisterSucursalOpen] = useState(false);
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
            toast.success(result.message);
            closeEditCompany();
        } catch (err) {
            toast.error(handleApiError(err));
        } finally {
            setIsSavingCompany(false);
        }
    };

    const openRegisterSucursal = () => {
        if (!hasPlanRoom(planUsage?.subsidiaries)) {
            return toast.warning('Alcanzaste el límite de tu plan para registrar sucursales, actualiza de plan.', { duration: 5000 });
        }
        setIsRegisterSucursalOpen(true);
    };

    const closeRegisterSucursal = () => setIsRegisterSucursalOpen(false);

    // Modal global de usuario — alta, edición o el propio perfil, con el árbol del tenant de esta empresa.
    const can = usePermission();
    const sessionUserPublicId = useSessionStore((state) => state.user?.publicId);
    const [userForm, setUserForm] = useState<UserFormTarget | null>(null);

    const openUserModal = () => {
        if (!company) return;
        if (!hasPlanRoom(planUsage?.users)) {
            return toast.warning('Alcanzaste el límite de tu plan para registrar usuarios, actualiza de plan.', { duration: 5000 });
        }
        setUserForm({ mode: 'register', role: 'administrador', tenantId: company.tenantId });
    };

    const isSelf = (user: CompanyUser) => user.publicId === sessionUserPublicId;
    const canManageUser = (user: CompanyUser) => isSelf(user) || can(ROLE_MANAGE_PERMISSIONS[user.role]);

    const openManageUser = (user: CompanyUser) => {
        if (!company) return;
        setUserForm(isSelf(user)
            ? { mode: 'self', role: user.role, tenantId: company.tenantId }
            : { mode: 'edit', role: user.role, publicId: user.publicId, tenantId: company.tenantId });
    };

    const closeUserForm = () => setUserForm(null);

    return {
        company,
        subsidiaries,
        users,
        branchesStatus,
        usersStatus,
        isLoading,
        errorStatus,
        errorMessage,
        retry: reload,
        planUsage,
        notificationsTier,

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

        userForm,
        openUserModal,
        openManageUser,
        canManageUser,
        closeUserForm,
        isRegisterSucursalOpen,
        closeRegisterSucursal,
    };
};

export default useCompany;
