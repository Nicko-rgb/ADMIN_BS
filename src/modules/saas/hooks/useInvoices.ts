import { useCallback, useEffect, useState } from 'react';
import PlanUsageService from '../service/planUsageService';
import SubscriptionService from '../service/subscriptionService';
import { describeRenewal } from '../utils/renewalMessage';
import { resolveSubscriptionState } from '../utils/subscriptionStatus';
import { useTenantParam } from '../../../shared/store/tenantStore';
import { usePermission } from '../../../shared/hooks/usePermission';
import { handleApiError } from '../../../shared/utils/errorHandler';
import toast from '../../../shared/utils/toast';
import type { PaginationMeta } from '../../../shared/interfaces/pagination.interface';
import type { CompanySubscription } from '../interfaces/subscription.interface';
import type { SubscriptionInvoice } from '../interfaces/invoice.interface';

const PAGE_LIMIT = 10;
const EMPTY_PAGINATION: PaginationMeta = { page: 1, limit: PAGE_LIMIT, total: 0, totalPages: 1 };

// Plan actual y facturas paginadas de la suscripción del tenant.
export const useInvoices = () => {
    const can = usePermission();
    const tenantId = useTenantParam();
    const canView = can('subscription.view');
    const requestTenantId = canView ? tenantId : undefined;

    const [reloadToken, setReloadToken] = useState(0);
    const [plan, setPlan] = useState<{ key: string; subscription: CompanySubscription | null; isOwner: boolean; error: string }>({ key: '', subscription: null, isOwner: false, error: '' });
    // La página elegida pertenece a un tenant: al cambiar de tenant vuelve a la primera.
    const [selected, setSelected] = useState({ tenantId: '', page: 1 });
    const page = selected.tenantId === requestTenantId ? selected.page : 1;
    const setPage = (next: number) => setSelected({ tenantId: requestTenantId ?? '', page: next });
    const [invoices, setInvoices] = useState<{ key: string; rows: SubscriptionInvoice[]; pagination: PaginationMeta }>({ key: '', rows: [], pagination: EMPTY_PAGINATION });
    const [isCancelOpen, setIsCancelOpen] = useState(false);
    const [isCanceling, setIsCanceling] = useState(false);
    const [isReactivateOpen, setIsReactivateOpen] = useState(false);
    const [isReactivating, setIsReactivating] = useState(false);
    const [isResendingLink, setIsResendingLink] = useState(false);

    const planKey = `${requestTenantId ?? ''}:${reloadToken}`;
    const invoicesKey = `${planKey}:${page}`;

    useEffect(() => {
        if (!requestTenantId) return;
        let isCurrent = true;
        PlanUsageService.getOverview(requestTenantId)
            .then((data) => { if (isCurrent) setPlan({ key: planKey, subscription: data.subscription, isOwner: data.isOwner, error: '' }); })
            .catch((err: unknown) => {
                if (isCurrent) setPlan({ key: planKey, subscription: null, isOwner: false, error: handleApiError(err) });
            });
        return () => { isCurrent = false; };
    }, [requestTenantId, planKey]);

    useEffect(() => {
        if (!requestTenantId) return;
        let isCurrent = true;
        SubscriptionService.listInvoices(requestTenantId, page, PAGE_LIMIT)
            .then((res) => { if (isCurrent) setInvoices({ key: invoicesKey, rows: res.data, pagination: res.pagination }); })
            .catch((err: unknown) => {
                if (!isCurrent) return;
                setInvoices({ key: invoicesKey, rows: [], pagination: EMPTY_PAGINATION });
                toast.error(handleApiError(err));
            });
        return () => { isCurrent = false; };
    }, [requestTenantId, page, invoicesKey]);

    const reload = useCallback(() => setReloadToken((token) => token + 1), []);
    const openCancel = () => setIsCancelOpen(true);
    const closeCancel = () => setIsCancelOpen(false);

    const confirmCancel = async () => {
        if (!requestTenantId) return;
        setIsCanceling(true);
        try {
            const res = await SubscriptionService.cancel(requestTenantId);
            toast.success(res.message);
            closeCancel();
            reload();
        } catch (err) {
            toast.error(handleApiError(err));
        } finally {
            setIsCanceling(false);
        }
    };
    const openReactivate = () => setIsReactivateOpen(true);
    const closeReactivate = () => setIsReactivateOpen(false);

    const confirmReactivate = async () => {
        if (!requestTenantId) return;
        setIsReactivating(true);
        try {
            const res = await SubscriptionService.reactivate(requestTenantId);
            toast.success(res.message);
            closeReactivate();
            reload();
        } catch (err) {
            toast.error(handleApiError(err));
        } finally {
            setIsReactivating(false);
        }
    };

    const resendPaymentLink = async () => {
        if (!requestTenantId) return;
        setIsResendingLink(true);
        try {
            const res = await SubscriptionService.resendPaymentLink(requestTenantId);
            toast.success(res.message);
        } catch (err) {
            toast.error(handleApiError(err));
            reload();
        } finally {
            setIsResendingLink(false);
        }
    };

    // Mejorar plan todavía no tiene endpoint.
    const upgradePlan = () => toast.warning('Pronto podrás mejorar tu plan desde aquí.');

    const { subscription } = plan;
    const canManage = can('subscription.manage');
    const isOwnerManager = canManage && plan.isOwner && !!subscription;

    return {
        tenantId, requestTenantId, canView, canManage,
        subscription,
        subscriptionState: subscription ? resolveSubscriptionState(subscription) : null,
        renewal: subscription ? describeRenewal(subscription) : null,
        canCancel: isOwnerManager && subscription.isEffective && !subscription.cancelAtPeriodEnd
            && (subscription.status === 'ACTIVE' || subscription.status === 'PAST_DUE'),
        canUpdateCard: isOwnerManager && subscription.gateway === 'MERCADOPAGO' && !!subscription.paymentCard
            && (subscription.status === 'ACTIVE' || subscription.status === 'PAST_DUE'),
        canReactivate: isOwnerManager && subscription.status === 'CANCELED' && subscription.isEffective
            && !!subscription.currentPeriodEnd && new Date(subscription.currentPeriodEnd) > new Date(),
        canUpgrade: canManage && !!subscription?.isEffective,
        canPurchase: isOwnerManager && !subscription.isEffective,
        canResendLink: isOwnerManager && subscription.status === 'PENDING'
            && !!subscription.paymentLinkExpiresAt && new Date(subscription.paymentLinkExpiresAt) > new Date(),
        isLoading: Boolean(requestTenantId) && plan.key !== planKey,
        error: plan.key === planKey ? plan.error : '',
        reload,
        invoices: invoices.rows,
        pagination: invoices.pagination,
        isLoadingInvoices: invoices.key !== invoicesKey,
        setPage,
        isCancelOpen, isCanceling, openCancel, closeCancel, confirmCancel,
        isReactivateOpen, isReactivating, openReactivate, closeReactivate, confirmReactivate,
        isResendingLink, resendPaymentLink, upgradePlan,
    };
};

export default useInvoices;
