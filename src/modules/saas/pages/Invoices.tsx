import {
    AlertCircle, ArrowUpCircle, Building2, CalendarDays, CheckCircle2, CreditCard,
    Crown, Info, RefreshCw, RotateCcw, Send, ShoppingCart, TriangleAlert, Wallet,
} from 'lucide-react';
import { Button, Dialog, EmptyScreen, ForbiddenScreen, LoadingScreen, Table } from '../../../shared/components';
import { formatCurrency } from '../../../shared/utils/formatNumber';
import type { TableColumn } from '../../../shared/components';
import { usePageHeader } from '../../../shared/store/headerStore';
import { formatMediumDate } from '../../../shared/utils/formatDate';
import { useInvoices } from '../hooks/useInvoices';
import { useUpdateCard } from '../hooks/useUpdateCard';
import { UpdateCardModal } from '../components/UpdateCardModal';
import { usePurchasePlan } from '../hooks/usePurchasePlan';
import { PurchasePlanModal } from '../components/PurchasePlanModal';
import type { SubscriptionInvoice } from '../interfaces/invoice.interface';
import { BILLING_PERIOD_LABELS, formatPaymentCard, INVOICE_STATUS_LABELS, INVOICE_TYPE_LABELS } from '../utils/invoiceFormat';
import '../styles/Invoices.css';

const INVOICE_COLUMNS: TableColumn<SubscriptionInvoice>[] = [
    { key: 'paidAt', header: 'Fecha de pago', render: (row) => formatMediumDate(row.paidAt) },
    { key: 'planName', header: 'Plan', render: (row) => `${row.planName} · ${BILLING_PERIOD_LABELS[row.billingPeriod] ?? row.billingPeriod}` },
    { key: 'period', header: 'Período', render: (row) => `${formatMediumDate(row.periodStart)} — ${formatMediumDate(row.periodEnd)}` },
    { key: 'type', header: 'Concepto', render: (row) => INVOICE_TYPE_LABELS[row.type] ?? row.type },
    { key: 'amount', header: 'Monto', render: (row) => formatCurrency(row.amount, row.currency) },
    {
        key: 'status',
        header: 'Estado',
        render: (row) => <span className={`invoice_status ${row.status.toLowerCase()}`}>{INVOICE_STATUS_LABELS[row.status] ?? row.status}</span>,
    },
];

const RENEWAL_ICONS = { info: Info, warning: AlertCircle, danger: TriangleAlert };

const Invoices = () => {
    const {
        tenantId, requestTenantId, canView, subscription, subscriptionState, renewal,
        canCancel, canReactivate, canUpdateCard, canUpgrade, canPurchase, canResendLink,
        isLoading, error, reload, invoices, pagination, isLoadingInvoices, setPage,
        isCancelOpen, isCanceling, openCancel, closeCancel, confirmCancel,
        isReactivateOpen, isReactivating, openReactivate, closeReactivate, confirmReactivate,
        isResendingLink, resendPaymentLink, upgradePlan,
    } = useInvoices();
    const { isCardOpen, isSavingCard, openCard, closeCard, cardAmount, payerEmail, submitCard } = useUpdateCard(requestTenantId, subscription, reload);
    const {
        isPurchaseOpen, isPurchasing, isLoadingPlans, plans, selectedPlanId, billingPeriod,
        openPurchase, closePurchase, selectPlan, selectBillingPeriod, confirmPurchase,
    } = usePurchasePlan(requestTenantId, subscription, reload);

    usePageHeader({
        title: 'Facturación',
        subtitle: 'Consulta tu suscripción y tu historial de facturación.',
        icon: CreditCard,
        breadcrumbs: [{ label: 'Facturación' }],
    });

    if (!canView) return <ForbiddenScreen message="No tienes acceso a la suscripción." />;
    if (!tenantId) return <EmptyScreen icon={Building2} message="No tienes una empresa asociada para consultar una suscripción." />;
    if (isLoading) return <LoadingScreen message="Cargando suscripción..." size="sm" />;
    if (error) return <EmptyScreen icon={AlertCircle} message={error} actionText="Volver a intentar" iconBtn={RefreshCw} onAction={reload} />;
    if (!subscription || !subscriptionState || !renewal) return <EmptyScreen icon={Crown} message="No hay una suscripción registrada." />;

    const RenewalIcon = RENEWAL_ICONS[renewal.tone];

    return (
        <div className="invoices_page">
            <section className="current_plan card">
                <div className="plan_header">
                    <span className="plan_icon center"><Crown size={22} /></span>
                    <div className="plan_title">
                        <span className="overline">Plan actual</span>
                        <h2>{subscription.plan?.name ?? 'Sin plan'}</h2>
                        <div className="badges">
                            <span className={`badge ${subscriptionState.tone}`}>{subscriptionState.label}</span>
                            <span className={`badge ${subscription.isEffective ? 'success' : 'neutral'}`}>
                                <CheckCircle2 size={13} />{subscription.isEffective ? 'Vigente' : 'No vigente'}
                            </span>
                        </div>
                    </div>
                    {canUpgrade && <Button text="Mejorar plan" icon={ArrowUpCircle} onClick={upgradePlan} />}
                    {canPurchase && <Button text="Adquirir plan" icon={ShoppingCart} onClick={openPurchase} />}
                </div>

                <div className={`renewal_note ${renewal.tone}`}>
                    <RenewalIcon size={17} />
                    <p>{renewal.text}</p>
                    {canReactivate && <Button text="Reactivar Suscripción" icon={RotateCcw} onClick={openReactivate} />}
                    {canResendLink && <Button text="Reenviar link de pago" icon={Send} loading={isResendingLink} onClick={resendPaymentLink} />}
                </div>

                <dl className="plan_facts">
                    <div>
                        <dt><CreditCard size={15} />Facturación</dt>
                        <dd>{BILLING_PERIOD_LABELS[subscription.billingPeriod ?? ''] ?? '—'}</dd>
                    </div>
                    <div>
                        <dt><CalendarDays size={15} />Fin del período</dt>
                        <dd>{formatMediumDate(subscription.currentPeriodEnd)}</dd>
                    </div>
                    <div>
                        <dt><Building2 size={15} />Empresa titular</dt>
                        <dd>{subscription.primaryCompany?.name ?? '—'}</dd>
                    </div>
                </dl>
            </section>

            <section className="payment_method">
                <header>
                    <h2>Medio de pago</h2>
                    <p>Tarjeta con la que se hará el próximo cobro de tu suscripción.</p>
                </header>
                <div className="payment_card card">
                    <span className="card_icon center"><Wallet size={20} /></span>
                    <p className={subscription.paymentCard ? 'card_label' : 'card_label empty'}>
                        {subscription.paymentCard ? formatPaymentCard(subscription.paymentCard) : 'Aún no hay una tarjeta registrada.'}
                    </p>
                    {canUpdateCard && <Button text="Actualizar" size="sm" color="secondary" icon={RefreshCw} onClick={openCard} />}
                </div>
            </section>

            <section className="invoices">
                <header>
                    <h2>Facturas</h2>
                    <p>Pagos asociados a tu suscripción.</p>
                </header>
                <Table
                    columns={INVOICE_COLUMNS}
                    data={invoices}
                    keyExtractor={(row) => row.publicId}
                    isLoading={isLoadingInvoices}
                    emptyMessage="Aún no hay facturas"
                    pagination={pagination}
                    onPageChange={setPage}
                />
            </section>

            {canCancel && (
                <section className="danger_zone card">
                    <div>
                        <h2><TriangleAlert size={18} />Zona de peligro</h2>
                        <p>Al cancelar se detiene el cobro automático. Tu suscripción sigue vigente hasta que termine el período actual.</p>
                    </div>
                    <Button text="Cancelar suscripción" color="danger" onClick={openCancel} />
                </section>
            )}

            <Dialog
                isOpen={isCancelOpen}
                isLoading={isCanceling}
                onClose={closeCancel}
                variant="danger"
                title="¿Cancelar tu suscripción?"
                description={`Se anulará el pago recurrente. Podrás seguir usando tu suscripción hasta el ${formatMediumDate(subscription.currentPeriodEnd)}.`}
                primaryAction={{ label: 'Sí, cancelar suscripción', onClick: confirmCancel }}
                secondaryAction={{ label: 'Mantener suscripción', onClick: closeCancel }}
            />

            <UpdateCardModal
                isOpen={isCardOpen}
                isSaving={isSavingCard}
                amount={cardAmount}
                payerEmail={payerEmail}
                onClose={closeCard}
                onSubmit={submitCard}
            />

            <PurchasePlanModal
                isOpen={isPurchaseOpen}
                isPurchasing={isPurchasing}
                isLoadingPlans={isLoadingPlans}
                plans={plans}
                selectedPlanId={selectedPlanId}
                billingPeriod={billingPeriod}
                onClose={closePurchase}
                onSelectPlan={selectPlan}
                onSelectBillingPeriod={selectBillingPeriod}
                onConfirm={confirmPurchase}
            />

            <Dialog
                isOpen={isReactivateOpen}
                isLoading={isReactivating}
                onClose={closeReactivate}
                title="¿Reactivar tu suscripción?"
                description={`No se te cobrará nada ahora. El cobro automático continuará el ${formatMediumDate(subscription.currentPeriodEnd)}.`}
                primaryAction={{ label: 'Sí, reactivar', onClick: confirmReactivate }}
                secondaryAction={{ label: 'Cancelar', onClick: closeReactivate }}
            />
        </div>
    );
};

export default Invoices;
