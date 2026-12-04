import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import UserService from '../service/userService';
import { usePlanUsage } from '../../saas/hooks/usePlanUsage';
import { resolveSubscriptionState } from '../../saas/utils/subscriptionStatus';
import { handleApiError } from '../../../shared/utils/errorHandler';
import toast from '../../../shared/utils/toast';
import { useSessionStore } from '../../../shared/store/sessionStore';
import { useTenantTree } from '../../../shared/hooks/useTenantTree';
import { usePermission } from '../../../shared/hooks/usePermission';
import { formatDate, formatDateText } from '../../../shared/utils/formatDate';
import { DOCUMENT_TYPE_LABELS, ROLE_LABELS } from '../../../shared/utils/userConstants';
import type { DocumentType, ManagedRole, UserDetail } from '../../../shared/interfaces/user.interface';

const BILLING_PERIOD_LABELS: Record<string, string> = { monthly: 'Mensual', yearly: 'Anual' };
const profileName = (profile: UserDetail) => [profile.firstName, profile.lastName].filter(Boolean).join(' ');
const initials = (name: string) => name.split(' ').filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase();

// Cuenta del usuario autenticado y suscripción de su tenant (system no tiene).
export const useProfile = () => {
    const can = usePermission();
    const navigate = useNavigate();
    const scopeLevel = useSessionStore((state) => state.scopeLevel);
    const tenantId = useSessionStore((state) => state.user?.tenantId);
    const { companies } = useTenantTree(tenantId);
    const canViewSubscription = scopeLevel !== 1 && can('subscription.view');
    // Perfil
    const [profile, setProfile] = useState<UserDetail | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const { planUsage, isLoadingPlanUsage } = usePlanUsage(canViewSubscription ? tenantId : undefined);
    const subscription = planUsage?.subscription ?? null;
    const [isPasswordFogetOpen, setPasswordFogetOpen] = useState(false);

    const fetchProfile = useCallback(async () => {
        setIsLoading(true);
        try {
            const detail = await UserService.getOwnProfile();
            setProfile(detail);
        } catch (err) {
            toast.error(handleApiError(err));
        } finally {
            setIsLoading(false);
        }
    }, []);

    const openPasswordReset = () => setPasswordFogetOpen(true);
    const closePasswordReset = () => setPasswordFogetOpen(false);

    useEffect(() => {
        fetchProfile();
    }, [fetchProfile]);

    return {
        canReadProfile: can('user.profile_view'),
        canViewSubscription,
        scopeLevel,
        companies,
        profile,
        isLoading,
        subscription,
        subscriptionState: subscription ? resolveSubscriptionState(subscription) : null,
        nextInvoiceLabel: subscription ? formatDate(subscription.currentPeriodEnd) : '—',
        billingPeriodLabel: subscription ? BILLING_PERIOD_LABELS[subscription.billingPeriod ?? ''] ?? '—' : '—',
        name: profile ? profileName(profile) : '',
        initials: profile ? initials(profileName(profile)) : '',
        roleLabel: profile ? ROLE_LABELS[profile.role as ManagedRole] ?? profile.role : '',
        documentLabel: profile?.documentType ? DOCUMENT_TYPE_LABELS[profile.documentType as DocumentType] : null,
        birthDateLabel: profile ? formatDateText(profile.dateBirth) : '—',
        isLoadingSubscription: isLoadingPlanUsage,
        isPasswordFogetOpen,
        openPasswordReset,
        closePasswordReset,
        navigateToSubscriptions: () => navigate('/suscriptions'),
    };
};

export default useProfile;
