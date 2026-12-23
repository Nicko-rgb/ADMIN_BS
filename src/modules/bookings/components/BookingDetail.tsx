import { useState } from 'react';
import type { AnimationEvent } from 'react';
import { createPortal } from 'react-dom';
import { CalendarDays, CalendarX, HandCoins, History, RefreshCw, User, Wallet, X } from 'lucide-react';
import { LoadingScreen } from '../../../shared/components';
import { Button } from '../../../shared/components/Button';
import { Dialog } from '../../../shared/components/Dialog';
import { FormActions, FormRow, FormSection, InputField, SelectField } from '../../../shared/components/FormComponents';
import { BookingActionsMenu } from './BookingActionsMenu';
import useBookingDetail from '../hooks/useBookingDetail';
import useBookingPayment from '../hooks/useBookingPayment';
import useEscapeKey from '../hooks/useEscapeKey';
import { BOOKING_STATUS_LABELS } from '../utils/calendarBookings';
import { MOVEMENT_STATUS_LABELS, PAYMENT_CHANNEL_LABELS, PAYMENT_STATE_LABELS, formatMoney } from '../utils/bookingPaymentForm';
import type { BookingData, BookingDetailContext } from '../interfaces/createBooking.interface';
import '../styles/BookingDetail.css';

interface PanelHeaderProps {
    description: string;
    onClose: () => void;
    isDisabled?: boolean;
}

interface BookingDetailContentProps {
    booking: BookingData;
    onBookingChange: (booking: BookingData) => void;
    description: string;
    onClose: () => void;
}

interface BookingDetailProps {
    detail: BookingDetailContext | null;
    onClose: () => void;
}

const formatDateTime = (value: string | null): string => value
    ? new Date(value).toLocaleString('es-PE', { dateStyle: 'short', timeStyle: 'short' })
    : '—';

// Por qué no se puede cobrar un saldo pendiente: la reserva está cerrada o falta el permiso.
const blockedCollectionHint = (status: BookingData['status']): string => (status === 'PENDING' || status === 'CONFIRMED')
    ? 'No tienes permiso para registrar pagos (payment.confirmed).'
    : `La reserva está ${BOOKING_STATUS_LABELS[status].toLowerCase()}: ya no admite pagos.`;

const PanelHeader = ({ description, onClose, isDisabled = false }: PanelHeaderProps) => (
    <header className="booking_panel_header">
        <span className="booking_panel_icon" aria-hidden="true"><CalendarDays size={20} /></span>
        <div>
            <h2>Información de reserva</h2>
            <p>{description}</p>
        </div>
        <button type="button" className="booking_panel_close" onClick={onClose} disabled={isDisabled} aria-label="Cerrar">
            <X size={18} />
        </button>
    </header>
);

/** Detalle de una reserva: cliente, pago, reservas del pago, movimientos y cobro del saldo. */
const BookingDetailContent = ({ booking, onBookingChange, description, onClose }: BookingDetailContentProps) => {
    const {
        form, setField, errors, handleSubmit, close, isSubmitting, submitError,
        canConfirm, canReject, isRejectOpen, rejectTarget, askReject, closeReject, confirmBooking, rejectBooking,
        canCollect, collectStatus, hasPending, paymentOptions, isLoadingPaymentTypes, retryPaymentTypes,
    } = useBookingPayment(booking, onBookingChange, onClose);

    const { receiptNumber, currency, discountAmount, totalAmount, paidAmount, pendingAmount, status: paymentState, bookings, movements } = booking.payment;
    const confirmsOthers = bookings.some((item) => item.status === 'PENDING');
    const surplus = Number(paidAmount) - Number(totalAmount);
    // Total del pago si se rechaza la reserva elegida.
    const totalAfterReject = Math.max(0, Number(totalAmount) - Number(rejectTarget?.totalAmount ?? 0));
    const clientName = [booking.client?.firstName, booking.client?.lastName].filter(Boolean).join(' ') || 'Sin nombre';

    return (
        <>
            <PanelHeader description={description} onClose={close} isDisabled={isSubmitting} />
            <div className="booking_panel_body" aria-busy={isSubmitting}>
                <div className="booking_detail">
                    <FormSection title="Información del cliente" icon={User}>
                        <dl className="booking_detail_facts">
                            <div><dt>Nombre</dt><dd>{clientName}</dd></div>
                            <div><dt>Teléfono</dt><dd>{booking.client?.phone || '—'}</dd></div>
                            <div><dt>Correo</dt><dd>{booking.client?.email || '—'}</dd></div>
                        </dl>
                    </FormSection>

                    <FormSection title="Pago" icon={Wallet}>
                        <dl className={`booking_detail_facts is_${paymentState.toLowerCase()}`}>
                            <div><dt>Recibo</dt><dd>{receiptNumber}</dd></div>
                            <div><dt>Monto</dt><dd>{formatMoney(totalAmount, currency)}</dd></div>
                            <div><dt>Descuento</dt><dd>{formatMoney(discountAmount, currency)}</dd></div>
                            <div className="booking_detail_state"><dt>Estado</dt><dd>{PAYMENT_STATE_LABELS[paymentState]}</dd></div>
                            {hasPending && <div className="booking_detail_state"><dt>Falta pagar</dt><dd>{formatMoney(pendingAmount, currency)}</dd></div>}
                            {surplus > 0 && <div><dt>Excedente cobrado</dt><dd>{formatMoney(surplus, currency)}</dd></div>}
                        </dl>
                    </FormSection>

                    <FormSection title="Reservas de este pago" icon={CalendarDays}>
                        <ul className="booking_detail_siblings">
                            {bookings.map((item) => (
                                <li key={item.publicId} className={`status_${item.status.toLowerCase()}`} aria-current={item.publicId === booking.publicId || undefined}>
                                    <div>
                                        <strong>{item.bookingDate} · {item.startTime}–{item.endTime}</strong>
                                        <small>{BOOKING_STATUS_LABELS[item.status]}</small>
                                    </div>
                                    <strong>{formatMoney(item.totalAmount, currency)}</strong>
                                    <BookingActionsMenu
                                        status={item.status}
                                        label={`${item.bookingDate} ${item.startTime}`}
                                        canConfirm={canConfirm}
                                        canReject={canReject}
                                        isDisabled={isSubmitting}
                                        onConfirm={() => void confirmBooking(item.publicId)}
                                        onReject={() => askReject(item)}
                                    />
                                </li>
                            ))}
                        </ul>
                        {booking.cancellationReason && <p className="booking_detail_notes">{booking.cancellationReason}</p>}
                    </FormSection>

                    <FormSection title="Movimiento de Pagos" icon={History}>
                        {movements.length === 0 ? (
                            <p className="booking_detail_empty">Sin pagos registrados.</p>
                        ) : (
                            <ul className="booking_detail_payments">
                                {movements.map((movement) => (
                                    <li key={movement.publicId} className={movement.status === 'PAID' ? 'is_paid' : 'is_pending'}>
                                        <div>
                                            <strong>{movement.paymentTypeName ?? 'Pago'}</strong>
                                            <span>{`${PAYMENT_CHANNEL_LABELS[movement.channel]} · ${movement.status === 'PAID'
                                                ? formatDateTime(movement.paymentDate)
                                                : MOVEMENT_STATUS_LABELS[movement.status]}`}</span>
                                        </div>
                                        <strong>{formatMoney(movement.amount, currency)}</strong>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </FormSection>

                    {canCollect && (
                        <form className="booking_detail_collect" onSubmit={handleSubmit} noValidate aria-busy={isSubmitting}>
                            <FormSection title="Registrar pago" icon={HandCoins}>
                                <fieldset disabled={isSubmitting}>
                                    <FormRow>
                                        <InputField name="booking_collect_amount" label="Monto recibido" type="number" inputMode="decimal" min="0.01" step="0.01" value={form.amount} onChange={(e) => setField('amount')(e.target.value)} placeholder="0.00" required error={errors.amount} />
                                        <SelectField name="booking_collect_payment_type" label="Tipo de pago" value={form.payment_type_id} onChange={(e) => setField('payment_type_id')(String(e.target.value))} options={paymentOptions} placeholder={isLoadingPaymentTypes ? 'Cargando tipos de pago…' : 'Selecciona un tipo de pago'} disabled={isSubmitting || isLoadingPaymentTypes} required error={errors.payment_type_id} />
                                    </FormRow>
                                    {!isLoadingPaymentTypes && paymentOptions.length === 0 && (
                                        <div className="booking_detail_feedback" role="status">
                                            <span>No hay tipos de pago disponibles.</span>
                                            <Button type="button" text="Reintentar" icon={RefreshCw} color="secondary" size="sm" onClick={() => void retryPaymentTypes()} />
                                        </div>
                                    )}
                                    <p className="booking_detail_hint">Puedes cobrar todo el saldo o solo una parte; lo que falte seguirá pendiente.{confirmsOthers && ' El cobro confirma también las reservas pendientes de este pago.'}</p>
                                </fieldset>
                            </FormSection>
                            {submitError && <p className="booking_detail_error" role="alert">{submitError}</p>}
                            <FormActions>
                                <Button text="Cerrar" icon={X} size="lg" color="secondary" type="button" onClick={close} disabled={isSubmitting} />
                                <Button text="Registrar pago" icon={HandCoins} size="lg" type="submit" loading={isSubmitting} disabled={isLoadingPaymentTypes || paymentOptions.length === 0} />
                            </FormActions>
                        </form>
                    )}

                    {!canCollect && (
                        <>
                            {hasPending && <p className="booking_detail_hint">{blockedCollectionHint(collectStatus)}</p>}
                            <FormActions>
                                <Button text="Cerrar" icon={X} size="lg" color="secondary" type="button" onClick={close} />
                            </FormActions>
                        </>
                    )}
                </div>
            </div>
            {createPortal(<Dialog
                isOpen={isRejectOpen}
                isLoading={isSubmitting}
                onClose={() => { if (!isSubmitting) closeReject(); }}
                title="¿Rechazar la reserva?"
                description={`Se liberará el horario ${rejectTarget?.startTime}–${rejectTarget?.endTime} del ${rejectTarget?.bookingDate} y el total del pago bajará a ${formatMoney(totalAfterReject, currency)}.${Number(paidAmount) > totalAfterReject ? ` Ya se cobró ${formatMoney(paidAmount, currency)}: el excedente no se devuelve automáticamente.` : ''} Esta acción ya no se puede revertir.`}
                variant="danger"
                primaryAction={{ label: 'Rechazar reserva', icon: CalendarX, onClick: rejectBooking }}
                secondaryAction={{ label: 'Conservar', onClick: closeReject }}
            />, document.body)}
        </>
    );
};

// Pide la reserva y muestra carga o error hasta tenerla.
const BookingDetailLoader = ({ bookingPublicId, spaceName, branchName, onClose }: BookingDetailContext & { onClose: () => void }) => {
    const { booking, setBooking, error, retry } = useBookingDetail(bookingPublicId);
    const description = `${branchName} · ${spaceName}`;
    useEscapeKey(onClose, !booking);

    if (booking) return <BookingDetailContent booking={booking} onBookingChange={setBooking} description={description} onClose={onClose} />;

    return (
        <>
            <PanelHeader description={description} onClose={onClose} />
            <div className="booking_panel_body">
                {error ? (
                    <div className="booking_panel_error" role="alert">
                        <p>{error}</p>
                        <Button type="button" text="Reintentar" icon={RefreshCw} color="secondary" size="sm" onClick={retry} />
                    </div>
                ) : <LoadingScreen size="sm" message="Cargando reserva..." />}
            </div>
        </>
    );
};

/** Panel lateral derecho no modal: conserva el último detalle hasta terminar la animación de salida. */
export const BookingDetail = ({ detail, onClose }: BookingDetailProps) => {
    const [shownDetail, setShownDetail] = useState(detail);

    if (detail && detail !== shownDetail) setShownDetail(detail);
    if (!shownDetail) return null;

    const isClosing = !detail;

    const handleAnimationEnd = (event: AnimationEvent<HTMLElement>) => {
        if (isClosing && event.target === event.currentTarget) setShownDetail(null);
    };

    return (
        <aside className={`booking_panel ${isClosing ? 'is_closing' : ''}`} aria-label="Detalle de reserva" inert={isClosing} onAnimationEnd={handleAnimationEnd}>
            <BookingDetailLoader key={shownDetail.bookingPublicId} {...shownDetail} onClose={onClose} />
        </aside>
    );
};

export default BookingDetail;
