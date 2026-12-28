import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { usePermission } from '../../../shared/hooks/usePermission';
import { useCatalogActive } from '../../../shared/hooks/useCatalogActive';
import { handleApiError } from '../../../shared/utils/errorHandler';
import toast from '../../../shared/utils/toast';
import SubscriptionReportService from '../service/subscriptionReportService';
import {
    downloadBlob, formatPeriodLabel, isReportPreset, REPORT_STATES, resolvePresetRange, todayInLima,
} from '../utils/reportFormat';
import { formatCurrency } from '../../../shared/utils/formatNumber';
import type { PaginationMeta } from '../../../shared/interfaces/pagination.interface';
import type {
    ReportChartPlan, ReportCharge, ReportDashboard, ReportFilters, ReportKpi, ReportPreset, ReportQueryParams,
    ReportStateRow, RevenueChartPoint,
} from '../interfaces/subscriptionReport.interface';

const PAGE_LIMIT = 10;
const EMPTY_PAGINATION: PaginationMeta = { page: 1, limit: PAGE_LIMIT, total: 0, totalPages: 1 };
const DEFAULT_PRESET: ReportPreset = 'last_12_months';
const CHART_COLORS = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)'];
const OTHER_PLAN_COLOR = 'var(--text-muted)';
const FILTER_PARAMS: Record<keyof ReportFilters, string> = {
    preset: 'preset', from: 'from', to: 'to', groupBy: 'groupBy', planPublicId: 'plan', billingPeriod: 'billing', countryId: 'country',
};

const money = (amount: number) => formatCurrency(amount, 'PEN');

// Lee los filtros de la URL; un atajo de fechas calcula su rango hasta hoy.
const readFilters = (searchParams: URLSearchParams, today: string): ReportFilters => {
    const presetParam = searchParams.get('preset');
    const preset = isReportPreset(presetParam) ? presetParam : DEFAULT_PRESET;
    const range = preset === 'custom'
        ? { from: searchParams.get('from') ?? resolvePresetRange('this_month', today).from, to: searchParams.get('to') ?? today }
        : resolvePresetRange(preset, today);
    const billingPeriod = searchParams.get('billing');
    return {
        preset,
        ...range,
        groupBy: searchParams.get('groupBy') === 'day' ? 'day' : 'month',
        planPublicId: searchParams.get('plan') ?? '',
        billingPeriod: billingPeriod === 'monthly' || billingPeriod === 'yearly' ? billingPeriod : '',
        countryId: searchParams.get('country') ?? '',
    };
};

const toQueryParams = (filters: ReportFilters): ReportQueryParams => ({
    from: filters.from,
    to: filters.to,
    groupBy: filters.groupBy,
    planPublicId: filters.planPublicId || undefined,
    billingPeriod: filters.billingPeriod || undefined,
    countryId: filters.countryId ? Number(filters.countryId) : undefined,
});

const buildKpis = ({ revenue, subscriptions }: ReportDashboard): ReportKpi[] => {
    const feeShare = revenue.gross ? Math.round((revenue.fee / revenue.gross) * 1000) / 10 : 0;
    return [
        { key: 'gross', label: 'Cobrado (bruto)', value: money(revenue.gross), hint: `${revenue.charges} cobros en el rango` },
        { key: 'net', label: 'Ganancia neta', value: money(revenue.net), hint: 'Cobrado menos reembolsos y comisión' },
        { key: 'fee', label: 'Comisión MercadoPago', value: money(revenue.fee), hint: `${feeShare}% de lo cobrado` },
        { key: 'refunded', label: 'Reembolsos y contracargos', value: money(revenue.refunded), hint: 'Cobros del rango revertidos' },
        { key: 'mrr', label: 'Ingreso recurrente mensual', value: money(subscriptions.mrr), hint: 'Suscripciones que se renuevan, llevado a mes' },
        { key: 'effective', label: 'Suscripciones vigentes', value: String(subscriptions.effective), hint: `${revenue.newSubscriptions} nuevas en el rango` },
        { key: 'average', label: 'Neto por suscripción', value: money(revenue.averagePerSubscription), hint: `${revenue.payingSubscriptions} suscripciones pagaron` },
        { key: 'churned', label: 'Bajas', value: String(subscriptions.churned), hint: 'Perdieron la vigencia en el rango' },
    ];
};

// Reporte de suscripciones e ingresos de la plataforma: filtros en la URL, dashboard, cobros y Excel.
export const useSubscriptionsReport = () => {
    const can = usePermission();
    const canView = can('subscription.report_view');
    const [searchParams, setSearchParams] = useSearchParams();
    const { plans, loadPlans, countries, loadCountries } = useCatalogActive();
    const [today] = useState(todayInLima);
    const [reloadToken, setReloadToken] = useState(0);
    const [isExporting, setIsExporting] = useState(false);

    const filters = readFilters(searchParams, today);
    const page = Math.max(1, Number(searchParams.get('page')) || 1);
    const queryKey = JSON.stringify(toQueryParams(filters));
    const dashboardKey = `${queryKey}:${reloadToken}`;
    const chargesKey = `${dashboardKey}:${page}`;

    const [dashboardState, setDashboardState] = useState<{ key: string; data: ReportDashboard | null; error: string }>({ key: '', data: null, error: '' });
    const [chargesState, setChargesState] = useState<{ key: string; rows: ReportCharge[]; pagination: PaginationMeta }>({ key: '', rows: [], pagination: EMPTY_PAGINATION });

    useEffect(() => {
        if (!canView) return;
        loadPlans();
        loadCountries();
    }, [canView, loadPlans, loadCountries]);

    useEffect(() => {
        if (!canView) return;
        let isCurrent = true;
        SubscriptionReportService.getDashboard(JSON.parse(queryKey))
            .then((data) => { if (isCurrent) setDashboardState({ key: dashboardKey, data, error: '' }); })
            .catch((err: unknown) => { if (isCurrent) setDashboardState({ key: dashboardKey, data: null, error: handleApiError(err) }); });
        return () => { isCurrent = false; };
    }, [canView, queryKey, dashboardKey]);

    useEffect(() => {
        if (!canView) return;
        let isCurrent = true;
        SubscriptionReportService.listCharges(JSON.parse(queryKey), page, PAGE_LIMIT)
            .then((res) => { if (isCurrent) setChargesState({ key: chargesKey, rows: res.data, pagination: res.pagination }); })
            .catch((err: unknown) => {
                if (!isCurrent) return;
                setChargesState({ key: chargesKey, rows: [], pagination: EMPTY_PAGINATION });
                toast.error(handleApiError(err));
            });
        return () => { isCurrent = false; };
    }, [canView, queryKey, page, chargesKey]);

    const updateParams = (changes: Record<string, string>) => setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        Object.entries(changes).forEach(([param, value]) => (value ? next.set(param, value) : next.delete(param)));
        next.delete('page');
        return next;
    }, { replace: true });

    // Al pasar a "Personalizado" conserva el rango que se estaba viendo.
    const setFilter = (name: keyof ReportFilters, value: string) => updateParams({
        [FILTER_PARAMS[name]]: value,
        ...(name === 'preset' && value === 'custom' && { from: filters.from, to: filters.to }),
    });

    const setPage = (next: number) => setSearchParams((prev) => {
        const params = new URLSearchParams(prev);
        params.set('page', String(next));
        return params;
    }, { replace: true });

    const reload = useCallback(() => setReloadToken((token) => token + 1), []);

    const exportExcel = async () => {
        setIsExporting(true);
        try {
            const blob = await SubscriptionReportService.exportExcel(toQueryParams(filters));
            downloadBlob(blob, `reporte-suscripciones_${filters.from}_${filters.to}.xlsx`);
        } catch (err) {
            toast.error(handleApiError(err));
        } finally {
            setIsExporting(false);
        }
    };

    const dashboard = dashboardState.data;

    // Color fijo por plan según el orden del catálogo, sin importar los filtros.
    const planColors = useMemo(() => {
        const codes = [...plans].sort((a, b) => Number(a.priceMonthly) - Number(b.priceMonthly)).map((plan) => plan.code);
        dashboard?.seriesPlans.forEach((plan) => { if (!codes.includes(plan.code)) codes.push(plan.code); });
        return new Map(codes.map((code, index) => [code, CHART_COLORS[index] ?? OTHER_PLAN_COLOR]));
    }, [plans, dashboard]);

    const chartPlans: ReportChartPlan[] = useMemo(() => (dashboard?.seriesPlans ?? [])
        .map((plan) => ({ ...plan, color: planColors.get(plan.code) ?? OTHER_PLAN_COLOR }))
        .sort((a, b) => [...planColors.keys()].indexOf(a.code) - [...planColors.keys()].indexOf(b.code)), [dashboard, planColors]);

    const chartData: RevenueChartPoint[] = useMemo(() => (dashboard?.series ?? []).map((point) => ({
        period: point.period,
        label: formatPeriodLabel(point.period),
        gross: point.gross,
        fee: point.fee,
        refunded: point.refunded,
        net: point.net,
        ...Object.fromEntries(chartPlans.map((plan) => [plan.code, point.plans[plan.code] ?? 0])),
    })), [dashboard, chartPlans]);

    const planSlices = (dashboard?.byPlan ?? []).map((slice) => ({ ...slice, color: planColors.get(slice.code) ?? OTHER_PLAN_COLOR }));
    const stateRows: ReportStateRow[] = REPORT_STATES.map((row) => ({ ...row, total: dashboard?.subscriptions.byState[row.state] ?? 0 }));
    const billingSplit = {
        monthly: dashboard?.byBillingPeriod.find((row) => row.billingPeriod === 'monthly')?.total ?? 0,
        yearly: dashboard?.byBillingPeriod.find((row) => row.billingPeriod === 'yearly')?.total ?? 0,
    };

    return {
        canView,
        filters,
        setFilter,
        planOptions: plans.map((plan) => ({ value: plan.publicId, label: plan.name })),
        countryOptions: countries.map((country) => ({ value: String(country.id), label: country.country })),
        isLoadingDashboard: dashboardState.key !== dashboardKey,
        dashboardError: dashboardState.key === dashboardKey ? dashboardState.error : '',
        hasDashboard: Boolean(dashboard),
        reload,
        kpis: dashboard ? buildKpis(dashboard) : [],
        chartData,
        chartPlans,
        planSlices,
        stateRows,
        billingSplit,
        charges: chargesState.rows,
        chargesPagination: chargesState.pagination,
        isLoadingCharges: chargesState.key !== chargesKey,
        setPage,
        isExporting,
        exportExcel,
    };
};

export default useSubscriptionsReport;
