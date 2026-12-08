import { AlertCircle, Crown, FileSpreadsheet, RefreshCw } from 'lucide-react';
import { Button, EmptyScreen, ForbiddenScreen, LoadingScreen, Table } from '../../../shared/components';
import type { TableColumn } from '../../../shared/components';
import { usePageHeader } from '../../../shared/store/headerStore';
import { formatMediumDate } from '../../../shared/utils/formatDate';
import { useSubscriptionsReport } from '../hooks/useSubscriptionsReport';
import { ReportFilters } from '../components/ReportFilters';
import { ReportKpiCard } from '../components/ReportKpiCard';
import { RevenueChart } from '../components/RevenueChart';
import { PlanDistribution } from '../components/PlanDistribution';
import { SubscriptionStates } from '../components/SubscriptionStates';
import { BILLING_PERIOD_LABELS, formatMoney, INVOICE_STATUS_LABELS, INVOICE_TYPE_LABELS } from '../utils/invoiceFormat';
import type { ReportCharge } from '../interfaces/subscriptionReport.interface';
import '../styles/SubscriptionsPage.css';

const CHARGE_COLUMNS: TableColumn<ReportCharge>[] = [
    { key: 'paidAt', header: 'Fecha de cobro', render: (row) => formatMediumDate(row.paidAt) },
    { key: 'companyName', header: 'Empresa', render: (row) => row.companyName },
    { key: 'countryName', header: 'País', render: (row) => row.countryName || '—' },
    { key: 'planName', header: 'Plan', render: (row) => `${row.planName} · ${BILLING_PERIOD_LABELS[row.billingPeriod] ?? row.billingPeriod}` },
    { key: 'type', header: 'Concepto', render: (row) => INVOICE_TYPE_LABELS[row.type] ?? row.type },
    { key: 'amount', header: 'Monto', render: (row) => formatMoney(row.amount, row.currency) },
    { key: 'fee', header: 'Comisión', render: (row) => formatMoney(row.fee, row.currency) },
    { key: 'net', header: 'Neto', render: (row) => formatMoney(row.net, row.currency) },
    {
        key: 'status',
        header: 'Estado',
        render: (row) => <span className={`charge_status ${row.status.toLowerCase()}`}>{INVOICE_STATUS_LABELS[row.status] ?? row.status}</span>,
    },
];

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
                <ReportFilters filters={filters} planOptions={planOptions} countryOptions={countryOptions} onChange={setFilter} />
                <Button text="Exportar Excel" icon={FileSpreadsheet} loading={isExporting} disabled={!hasDashboard} onClick={exportExcel} />
            </div>

            {dashboardError && <EmptyScreen icon={AlertCircle} message={dashboardError} actionText="Volver a intentar" iconBtn={RefreshCw} onAction={reload} />}
            {!dashboardError && !hasDashboard && <LoadingScreen message="Cargando reporte..." size="sm" />}

            {!dashboardError && hasDashboard && (
                <div className={isLoadingDashboard ? 'report_body is_loading' : 'report_body'}>
                    <section className="kpi_grid">
                        {kpis.map((kpi) => <ReportKpiCard key={kpi.key} kpi={kpi} />)}
                    </section>

                    <section className="report_panel card revenue">
                        <header>
                            <h2>Ingresos por período</h2>
                            <p>Lo cobrado en cada período por plan, según la fecha de cobro.</p>
                        </header>
                        <RevenueChart data={chartData} plans={chartPlans} />
                    </section>

                    <div className="report_columns">
                        <section className="report_panel card">
                            <header>
                                <h2>Suscripciones vigentes por plan</h2>
                                <p>Hoy, según el plan, la periodicidad y el país filtrados.</p>
                            </header>
                            <PlanDistribution slices={planSlices} billingSplit={billingSplit} />
                        </section>
                        <section className="report_panel card">
                            <header>
                                <h2>Suscripciones por estado</h2>
                                <p>Estado actual de cada suscripción, con los mismos filtros.</p>
                            </header>
                            <SubscriptionStates rows={stateRows} />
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
