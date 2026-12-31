import { ArrowLeft, CalendarDays, Clock, CreditCard, History, Printer, Receipt, Store } from 'lucide-react';
import { Button, ForbiddenScreen, NotFoundScreen } from '../../../shared/components';
import { usePageHeader } from '../../../shared/store/headerStore';
import { formatDateTime, formatTime12, formatWeekdayMediumDate } from '../../../shared/utils/formatDate';
import { formatMoney } from '../../../shared/utils/formatNumber';
import useTicket from '../hooks/useTicket';
import { PAYMENT_CHANNEL_LABELS, PAYMENT_STATE_LABELS, toCents } from '../utils/bookingForms';
import { BOOKING_STATUS_LABELS } from '../utils/calendarBookings';
import '../styles/Ticket.css';

const TicketSkeleton = () => (
    <div className="ticket_page">
        <article className="ticket" aria-busy="true">
            <div className="ticket_paper">
                <span className="skeleton title_skeleton" />
                <span className="skeleton text_skeleton" />
                <span className="skeleton block_skeleton" />
                <span className="skeleton block_skeleton" />
            </div>
        </article>
    </div>
);

const Ticket = () => {
    const { receiptNumber, ticket, bookingsByDate, isLoading, errorStatus, errorMessage, retry, print, goBack } = useTicket();

    usePageHeader({
        title: 'Ticket',
        subtitle: `Recibo ${receiptNumber}`,
        icon: Receipt,
        documentTitle: `Ticket ${receiptNumber}`,
        breadcrumbs: [{ label: 'Reservas', path: '/bookings' }, { label: 'Ticket' }],
    });

    if (isLoading) return <TicketSkeleton />;
    if (errorStatus === 'forbidden') return <ForbiddenScreen onRetry={retry} message={errorMessage || 'No tienes acceso a este ticket.'} />;
    if (errorStatus || !ticket) return <NotFoundScreen onRetry={retry} message={errorMessage || 'No encontramos este ticket.'} />;

    const { issuer, client, currency } = ticket;
    const hasDebt = toCents(ticket.pendingAmount) > 0;

    return (
        <div className="ticket_page">
            <article className="ticket">
                <div className="ticket_paper">
                    <header className="ticket_header">
                        <div className="ticket_brand">
                            <h2>{issuer.companyName}</h2>
                            {issuer.document && <span>RUC {issuer.document}</span>}
                        </div>
                        <div className="ticket_badge">
                            <span>Ticket</span>
                            <p>{ticket.receiptNumber}</p>
                        </div>
                    </header>

                    <section className="ticket_section">
                        <h4><Store size={15} /> Sucursal</h4>
                        <p><strong>Sucursal</strong> {issuer.sucursalName ?? '—'}</p>
                        <p><strong>Dirección</strong> {issuer.address ?? '—'}</p>
                        {issuer.phone && <p><strong>Teléfono</strong> {issuer.phone}</p>}
                    </section>

                    <section className="ticket_section">
                        <h4><CalendarDays size={15} /> Reservas</h4>
                        <div className="ticket_list">
                            {bookingsByDate.map(([date, bookings]) => (
                                <div key={date} className="ticket_group">
                                    <p className="ticket_group_title">{formatWeekdayMediumDate(date)}</p>
                                    <ul>
                                        {bookings.map((booking) => (
                                            <li key={booking.publicId} className={`status_${booking.status.toLowerCase()}`}>
                                                <span className="item_main">
                                                    <span><Clock size={13} /> {formatTime12(booking.startTime)} – {formatTime12(booking.endTime)}</span>
                                                    {booking.spaceName && <small>{booking.spaceName}</small>}
                                                </span>
                                                <span className="ticket_status">{BOOKING_STATUS_LABELS[booking.status]}</span>
                                                <span className="item_amount">{formatMoney(booking.totalAmount, currency)}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </div>
                    </section>

                    <section className="ticket_section">
                        <h4><CreditCard size={15} /> Información de pago</h4>
                        <p><strong>Cliente</strong> {[client?.firstName, client?.lastName].filter(Boolean).join(' ') || '—'}</p>
                        {client?.phone && <p><strong>Teléfono</strong> {client.phone}</p>}
                        <p>
                            <strong>Estado del pago</strong>
                            <span className={`ticket_status status_${ticket.status.toLowerCase()}`}>{PAYMENT_STATE_LABELS[ticket.status]}</span>
                        </p>
                        <p><strong>Emitido</strong> {formatDateTime(ticket.issuedAt)}</p>
                    </section>

                    <section className="ticket_section">
                        <h4><History size={15} /> Pagos recibidos</h4>
                        {ticket.movements.length ? (
                            <ul className="ticket_movements">
                                {ticket.movements.map((movement) => (
                                    <li key={movement.publicId}>
                                        <span className="item_main">
                                            <span>{movement.direction === 'OUT' && 'Sobrante devuelto · '}{movement.paymentTypeName ?? 'Pago'} · {PAYMENT_CHANNEL_LABELS[movement.channel]}</span>
                                            <small>{formatDateTime(movement.paymentDate ?? movement.createdAt)}</small>
                                        </span>
                                        <span className="item_amount">{movement.direction === 'OUT' && '− '}{formatMoney(movement.amount, currency)}</span>
                                    </li>
                                ))}
                            </ul>
                        ) : <p className="ticket_empty">Sin pagos recibidos.</p>}
                    </section>

                    <div className="ticket_total">
                        <aside>
                            <div className="total_row"><span>Monto total</span><span>{formatMoney(ticket.totalAmount, currency)}</span></div>
                            <div className="total_row"><span>Descuento</span><span>{formatMoney(ticket.discountAmount, currency)}</span></div>
                            <div className="total_row"><span>Pagado</span><span>{formatMoney(ticket.paidAmount, currency)}</span></div>
                        </aside>
                        <div className="total_row grand_total">
                            <span>{hasDebt ? 'Debe' : 'Deuda'}</span>
                            <span>{hasDebt ? formatMoney(ticket.pendingAmount, currency) : 'Sin deuda'}</span>
                        </div>
                    </div>

                    <footer className="ticket_footer">
                        <p>Gracias por tu reserva.</p>
                        <p>Este ticket es un comprobante interno de tu reserva.</p>
                    </footer>
                </div>

                <div className="ticket_actions">
                    <Button text="Volver" icon={ArrowLeft} iconPosition="left" color="secondary" size="lg" onClick={goBack} />
                    <Button text="Imprimir" icon={Printer} iconPosition="left" size="lg" onClick={print} />
                </div>
            </article>
        </div>
    );
};

export default Ticket;
