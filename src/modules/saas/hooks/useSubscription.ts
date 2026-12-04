import { useCallback, useEffect, useState } from 'react';
import PlanUsageService from '../service/planUsageService';
import SubscriptionService from '../service/subscriptionService';
import { describeRenewal } from '../utils/renewalMessage';
import { resolveSubscriptionState } from '../utils/subscriptionStatus';
import { useTenantParam } from '../../../shared/hooks/useTenantParam';
import { usePermission } from '../../../shared/hooks/usePermission';
import { handleApiError } from '../../../shared/utils/errorHandler';
import toast from '../../../shared/utils/toast';
import type { PaginationMeta } from '../../../shared/interfaces/pagination.interface';
import type { CompanySubscription } from '../interfaces/subscription.interface';
import type { SubscriptionInvoice } from '../interfaces/invoice.interface';

const PAGE_LIMIT = 10;
const EMPTY_PAGINATION: PaginationMeta = { page: 1, limit: PAGE_LIMIT, total: 0, totalPages: 1 };

// Plan actual y facturas paginadas de la suscripción del tenant.
export const useSubscription = () => {
    const can = usePermission();
    const tenantId = useTenantParam();
    const canView = can('subscription.view');
    const requestTenantId = canView ? tenantId : undefined;

    const [reloadToken, setReloadToken] = useState(0);
    const [plan, setPlan] = useState<{ key: string; subscription: CompanySubscription | null; error: string }>({ key: '', subscription: null, error: '' });
    // La página elegida pertenece a un tenant: al cambiar de tenant vuelve a la primera.
    const [selected, setSelected] = useState({ tenantId: '', page: 1 });
    const page = selected.tenantId === requestTenantId ? selected.page : 1;
    const setPage = (next: number) => setSelected({ tenantId: requestTenantId ?? '', page: next });
    const [invoices, setInvoices] = useState<{ key: string; rows: SubscriptionInvoice[]; pagination: PaginationMeta }>({ key: '', rows: [], pagination: EMPTY_PAGINATION });
    const [isCancelOpen, setIsCancelOpen] = useState(false);

    const planKey = `${requestTenantId ?? ''}:${reloadToken}`;
    const invoicesKey = `${planKey}:${page}`;

    useEffect(() => {
        if (!requestTenantId) return;
        let isCurrent = true;
        PlanUsageService.getOverview(requestTenantId)
            .then((data) => { if (isCurrent) setPlan({ key: planKey, subscription: data.subscription, error: '' }); })
            .catch((err: unknown) => {
                if (isCurrent) setPlan({ key: planKey, subscription: null, error: handleApiError(err) });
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

    // Cancelar y mejorar plan todavía no tienen endpoint.
    const confirmCancel = () => {
        closeCancel();
        toast.warning('La cancelación aún no está disponible. Tu suscripción no se modificó.');
    };
    const upgradePlan = () => toast.warning('Pronto podrás mejorar tu plan desde aquí.');

    const { subscription } = plan;
    const canManage = can('subscription.manage');

    return {
        tenantId, canView, canManage,
        subscription,
        subscriptionState: subscription ? resolveSubscriptionState(subscription) : null,
        renewal: subscription ? describeRenewal(subscription) : null,
        canCancel: canManage && !!subscription && !subscription.cancelAtPeriodEnd
            && (subscription.status === 'ACTIVE' || subscription.status === 'PAST_DUE'),
        isLoading: Boolean(requestTenantId) && plan.key !== planKey,
        error: plan.key === planKey ? plan.error : '',
        reload,
        invoices: invoices.rows,
        pagination: invoices.pagination,
        isLoadingInvoices: invoices.key !== invoicesKey,
        setPage,
        isCancelOpen, openCancel, closeCancel, confirmCancel,
        upgradePlan,
    };
};

export default useSubscription;
