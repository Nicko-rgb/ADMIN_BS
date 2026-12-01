import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ManageUserService from '../../../shared/service/manageUserService';
import SubscriptionService from '../../saas/service/subscriptionService';
import type { CompanySubscription } from '../../saas/interfaces/subscription.interface';
import { resolveSubscriptionState } from '../../saas/utils/subscriptionStatus';
import { handleApiError } from '../../../shared/utils/errorHandler';
import toast from '../../../shared/utils/toast';
import { useSessionStore } from '../../../shared/store/sessionStore';
import { useTenantTree } from '../../../shared/hooks/useTenantTree';
import { usePermission } from '../../../shared/hooks/usePermission';
import { formatDate, formatDateText } from '../../../shared/utils/formatDate';
import { DOCUMENT_TYPE_LABELS, ROLE_LABELS, isManagedRole } from '../../../shared/utils/userConstants';
import type { DocumentType, ManagedRole, UserDetail, UserFormTarget } from '../../../shared/interfaces/user.interface';

const BILLING_PERIOD_LABELS: Record<string, string> = { monthly: 'Mensual', yearly: 'Anual' };
const profileName = (profile: UserDetail) => [profile.firstName, profile.lastName].filter(Boolean).join(' ');
const initials = (name: string) => name.split(' ').filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase();

/**
 * Datos de la vista de perfil: cuenta del usuario autenticado + suscripción de su
 * empresa. `companyPublicId` debe ser una empresa raíz (nunca una sucursal) y es
 * opcional: sin él (ej. alcance `system`, que no tiene empresas en el contexto) la
 * suscripción queda vacía sin disparar request.
 */
export const useProfile = () => {
    const can = usePermission();
    const navigate = useNavigate();
    const scopeLevel = useSessionStore((state) => state.scopeLevel);
    const tenantId = useSessionStore((state) => state.user?.tenantId);
    const { tree, companies, isLoading: isLoadingTree } = useTenantTree(tenantId);
    const canViewSubscription = scopeLevel !== 1 && can('subscription.view');
    const subscriptionCompany = companies.find((company) => company.isPrimary) ?? companies[0];
    const companyPublicId = canViewSubscription ? subscriptionCompany?.publicId : undefined;
    // Perfil
    const [profile, setProfile] = useState<UserDetail | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    // Suscripción
    const [subscription, setSubscription] = useState<CompanySubscription | null>(null);
    const [isLoadingSubscription, setIsLoadingSubscription] = useState(Boolean(companyPublicId));
    const [isPasswordFogetOpen, setPasswordFogetOpen] = useState(false);
    const [selfForm, setSelfForm] = useState<UserFormTarget | null>(null);

    const fetchProfile = useCallback(async () => {
        setIsLoading(true);
        try {
            const detail = await ManageUserService.getOwnProfile();
            setProfile(detail);
        } catch (err) {
            toast.error(handleApiError(err));
        } finally {
            setIsLoading(false);
        }
    }, []);

    const fetchSubscription = useCallback(async ({ companyPublicId: companyId }: { companyPublicId: string }) => {
        setIsLoadingSubscription(true);
        try {
            const data = await SubscriptionService.getByCompanyPublicId(companyId);
            setSubscription(data);
        } catch (err) {
            toast.error(handleApiError(err));
        } finally {
            setIsLoadingSubscription(false);
        }
    }, [companyPublicId]);

    // Autoedición en el modal global — el dueño del tenant además se reasigna sobre su árbol.
    const openEditProfile = () => {
        if (!profile || !isManagedRole(profile.role)) return;
        setSelfForm({ mode: 'self', role: profile.role, tenantId: tree?.isOwner ? tree.tenantId : null });
    };

    const closeEditProfile = () => setSelfForm(null);

    const openPasswordReset = () => setPasswordFogetOpen(true);
    const closePasswordReset = () => setPasswordFogetOpen(false);

    useEffect(() => {
        fetchProfile();
    }, [fetchProfile]);

    useEffect(() => {
        if (!companyPublicId) {
            setSubscription(null);
            setIsLoadingSubscription(false);
            return;
        }
        fetchSubscription({ companyPublicId });
    }, [fetchSubscription, companyPublicId]);


    return {
        canReadProfile: can('user.profile_view'),
        canViewSubscription,
        scopeLevel,
        companies,
        profile,
        isLoading,
        subscription,
        subscriptionState: subscription ? resolveSubscriptionState(subscription) : null,
        nextInvoiceLabel: subscription ? formatDate(subscription.nextInvoiceAt ?? subscription.currentPeriodEnd) : '—',
        billingPeriodLabel: subscription ? BILLING_PERIOD_LABELS[subscription.billingPeriod ?? ''] ?? '—' : '—',
        name: profile ? profileName(profile) : '',
        initials: profile ? initials(profileName(profile)) : '',
        roleLabel: profile ? ROLE_LABELS[profile.role as ManagedRole] ?? profile.role : '',
        documentLabel: profile?.documentType ? DOCUMENT_TYPE_LABELS[profile.documentType as DocumentType] : null,
        birthDateLabel: profile ? formatDateText(profile.dateBirth) : '—',
        isLoadingSubscription: isLoadingSubscription || isLoadingTree,
        isPasswordFogetOpen,
        openPasswordReset,
        closePasswordReset,
        selfForm,
        openEditProfile,
        closeEditProfile,
        reloadProfile: fetchProfile,
        navigateToSubscriptions: () => navigate('/suscriptions'),
    };
};

export default useProfile;
