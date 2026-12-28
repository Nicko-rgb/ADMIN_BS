import { AlertCircle, Crown, FileSpreadsheet, RefreshCw } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Cell, LabelList, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Button, EmptyScreen, ForbiddenScreen, InputField, LoadingScreen, SelectField, Table } from '../../../shared/components';
import { formatCompactMoney, formatCurrency } from '../../../shared/utils/formatNumber';
import type { TableColumn } from '../../../shared/components';
import { usePageHeader } from '../../../shared/store/headerStore';
import { formatMediumDate } from '../../../shared/utils/formatDate';
import { useSubscriptionsReport } from '../hooks/useSubscriptionsReport';
import { BILLING_PERIOD_LABELS, INVOICE_STATUS_LABELS, INVOICE_TYPE_LABELS } from '../utils/invoiceFormat';
import { BILLING_PERIOD_OPTIONS, GROUP_BY_OPTIONS, PRESET_OPTIONS } from '../utils/reportFormat';
import type { ReportChartPlan, ReportCharge, RevenueChartPoint } from '../interfaces/subscriptionReport.interface';
import '../styles/SubscriptionsPage.css';

const PLAN_ROW_HEIGHT = 44;

const CHARGE_COLUMNS: TableColumn<ReportCharge>[] = [
    { key: 'paidAt', header: 'Fecha de cobro', render: (row) => formatMediumDate(row.paidAt) },
    { key: 'companyName', header: 'Empresa', render: (row) => row.companyName },
    { key: 'countryName', header: 'País', render: (row) => row.countryName || '—' },
    { key: 'planName', header: 'Plan', render: (row) => `${row.planName} · ${BILLING_PERIOD_LABELS[row.billingPeriod] ?? row.billingPeriod}` },
    { key: 'type', header: 'Concepto', render: (row) => INVOICE_TYPE_LABELS[row.type] ?? row.type },
    { key: 'amount', header: 'Monto', render: (row) => formatCurrency(row.amount, row.currency) },
    { key: 'fee', header: 'Comisión', render: (row) => formatCurrency(row.fee, row.currency) },
    { key: 'net', header: 'Neto', render: (row) => formatCurrency(row.net, row.currency) },
    {
        key: 'status',
        header: 'Estado',
        render: (row) => <span className={`charge_status ${row.status.toLowerCase()}`}>{INVOICE_STATUS_LABELS[row.status] ?? row.status}</span>,
    },
];

interface RevenueTooltipProps {
    active?: boolean;
    payload?: ReadonlyArray<{ payload: RevenueChartPoint }>;
    plans: ReportChartPlan[];
}

// Detalle del período al pasar sobre una barra: cobrado por plan y su desglose hasta el neto.
const RevenueTooltip = ({ active, payload, plans }: RevenueTooltipProps) => {
    const point = active ? payload?.[0]?.payload : undefined;
    if (!point) return null;
    return (
        <div className="revenue_tooltip">
            <strong>{point.label}</strong>
            {plans.map((plan) => (
                <p key={plan.code}>
                    <svg className="swatch" viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="5" fill={plan.color} /></svg>
                    <span>{plan.name}</span>
                    <b>{formatCurrency(Number(point[plan.code] ?? 0), 'PEN')}</b>
                </p>
            ))}
            <hr />
            <p><span>Cobrado</span><b>{formatCurrency(point.gross, 'PEN')}</b></p>
            <p><span>Reembolsos</span><b>− {formatCurrency(point.refunded, 'PEN')}</b></p>
            <p><span>Comisión MP</span><b>− {formatCurrency(point.fee, 'PEN')}</b></p>
            <p className="net"><span>Neto</span><b>{formatCurrency(point.net, 'PEN')}</b></p>
        </div>
    );
};

const SubscriptionsPage = () => {
    const {
        canView, filters, setFilter, planOptions, countryOptions,
        isLoadingDashboard, dashboardError, hasDashboard, reload,
        kpis, chartData, chartPlans, planSlices, stateRows, billingSplit,
        charges, chargesPagination, isLoadingCharges, setPage, isExporting, exportExcel,
    } = useSubscriptionsReport();

    usePageHeader({
        title: 'Suscripciones',
        subtitle: 'Reporte de suscripciones e ingresos de la plataforma.',
        icon: Crown,
        breadcrumbs: [{ label: 'Suscripciones' }],
        
    });

    if (!canView) return <ForbiddenScreen message="No tienes acceso al reporte de suscripciones." />;

    return (
        <div className="subscriptions_report">
            <div className="report_toolbar">
                <div className="report_filters card">
                    <SelectField label="Rango" name="preset" value={filters.preset} options={PRESET_OPTIONS} onChange={(e) => setFilter('preset', String(e.target.value))} />
                    {filters.preset === 'custom' && (
                        <>
                            <InputField label="Desde" name="from" type="date" value={filters.from} max={filters.to} onChange={(e) => setFilter('from', e.target.value)} />
                            <InputField label="Hasta" name="to" type="date" value={filters.to} min={filters.from} onChange={(e) => setFilter('to', e.target.value)} />
                        </>
                    )}
                    <SelectField label="Agrupar" name="groupBy" value={filters.groupBy} options={GROUP_BY_OPTIONS} onChange={(e) => setFilter('groupBy', String(e.target.value))} />
                    <SelectField label="Plan" name="plan" value={filters.planPublicId} options={planOptions} showDefaultOption onChange={(e) => setFilter('planPublicId', String(e.target.value))} />
                    <SelectField label="Periodicidad" name="billing" value={filters.billingPeriod} options={BILLING_PERIOD_OPTIONS} showDefaultOption onChange={(e) => setFilter('billingPeriod', String(e.target.value))} />
                    <SelectField label="País" name="country" value={filters.countryId} options={countryOptions} showDefaultOption onChange={(e) => setFilter('countryId', String(e.target.value))} />
                </div>
                <Button text="Exportar Excel" icon={FileSpreadsheet} loading={isExporting} disabled={!hasDashboard} onClick={exportExcel} />
            </div>

            {dashboardError && <EmptyScreen icon={AlertCircle} message={dashboardError} actionText="Volver a intentar" iconBtn={RefreshCw} onAction={reload} />}
            {!dashboardError && !hasDashboard && <LoadingScreen message="Cargando reporte..." size="sm" />}

            {!dashboardError && hasDashboard && (
                <div className={isLoadingDashboard ? 'report_body is_loading' : 'report_body'}>
                    <section className="kpi_grid">
                        {kpis.map((kpi) => (
                            <article key={kpi.key} className={`report_kpi card ${kpi.key}`}>
                                <span className="kpi_label">{kpi.label}</span>
                                <strong className="kpi_value">{kpi.value}</strong>
                                <span className="kpi_hint">{kpi.hint}</span>
                            </article>
                        ))}
                    </section>

                    <section className="report_panel card revenue">
                        <header>
                            <h2>Ingresos por período</h2>
                            <p>Lo cobrado en cada período, una barra por plan, según la fecha de cobro.</p>
                        </header>
                        <div className="revenue_chart">
                            <ResponsiveContainer width="100%" height={320}>
                                <BarChart data={chartData} margin={{ top: 8, right: 8, bottom: 0, left: 8 }} barCategoryGap="20%" barGap={2}>
                                    <CartesianGrid vertical={false} />
                                    <XAxis dataKey="label" tickLine={false} axisLine={false} minTickGap={12} />
                                    <YAxis tickFormatter={(value: number) => formatCompactMoney(value, 'PEN')} tickLine={false} axisLine={false} width={72} />
                                    <Tooltip content={<RevenueTooltip plans={chartPlans} />} cursor={{ fill: 'var(--surface-muted)' }} />
                                    <Legend iconType="circle" iconSize={9} formatter={(value) => <span className="legend_text">{value}</span>} />
                                    {chartPlans.map((plan) => (
                                        <Bar
                                            key={plan.code}
                                            dataKey={plan.code}
                                            name={plan.name}
                                            fill={plan.color}
                                            radius={[4, 4, 0, 0]}
                                            maxBarSize={28}
                                        />
                                    ))}
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </section>

                    <div className="report_columns">
                        <section className="report_panel card">
                            <header>
                                <h2>Suscripciones vigentes por plan</h2>
                                <p>Hoy, según el plan, la periodicidad y el país filtrados.</p>
                            </header>
                            <div className="plan_distribution">
                                {planSlices.length === 0 ? (
                                    <p className="empty">No hay suscripciones vigentes con estos filtros.</p>
                                ) : (
                                    <ResponsiveContainer width="100%" height={planSlices.length * PLAN_ROW_HEIGHT + 16}>
                                        <BarChart data={planSlices} layout="vertical" margin={{ top: 8, right: 40, bottom: 8, left: 0 }}>
                                            <XAxis type="number" hide allowDecimals={false} />
                                            <YAxis type="category" dataKey="name" tickLine={false} axisLine={false} width={84} />
                                            <Tooltip cursor={{ fill: 'var(--surface-muted)' }} formatter={(value) => [value, 'Vigentes']} />
                                            <Bar dataKey="total" radius={[0, 4, 4, 0]} maxBarSize={22}>
                                                {planSlices.map((slice) => <Cell key={slice.code} fill={slice.color} />)}
                                                <LabelList dataKey="total" position="right" />
                                            </Bar>
                                        </BarChart>
                                    </ResponsiveContainer>
                                )}
                                <dl className="billing_split">
                                    <div><dt>Mensuales</dt><dd>{billingSplit.monthly}</dd></div>
                                    <div><dt>Anuales</dt><dd>{billingSplit.yearly}</dd></div>
                                </dl>
                            </div>
                        </section>
                        <section className="report_panel card">
                            <header>
                                <h2>Suscripciones por estado</h2>
                                <p>Estado actual de cada suscripción, con los mismos filtros.</p>
                            </header>
                            <ul className="subscription_states">
                                {stateRows.map((row) => (
                                    <li key={row.state}>
                                        <span className={`state_badge ${row.tone}`}>{row.label}</span>
                                        <strong>{row.total}</strong>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    </div>
                </div>
            )}

            <section className="report_charges">
                <header>
                    <h2>Cobros</h2>
                    <p>Cada cobro del rango, del más reciente al más antiguo.</p>
                </header>
                <Table
                    columns={CHARGE_COLUMNS}
                    data={charges}
                    keyExtractor={(row) => row.publicId}
                    isLoading={isLoadingCharges}
                    emptyMessage="No hay cobros en este rango"
                    pagination={chargesPagination}
                    onPageChange={setPage}
                />
            </section>
        </div>
    );
};

export default SubscriptionsPage;
