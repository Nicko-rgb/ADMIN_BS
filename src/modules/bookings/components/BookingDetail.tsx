import { createPortal } from 'react-dom';
import { BadgeX, CalendarDays, CalendarX, HandCoins, History, Receipt, RefreshCw, Undo2, User, UserX, Wallet, X } from 'lucide-react';
import { Button } from '../../../shared/components/Button';
import { Dialog } from '../../../shared/components/Dialog';
import { FormActions, FormRow, FormSection, InputField, SelectField, TextAreaField } from '../../../shared/components/FormComponents';
import { formatDateTime, formatTime12, formatWeekdayMediumDate } from '../../../shared/utils/formatDate';
import { BookingActionsMenu } from './BookingActionsMenu';
import { PaymentProof } from './PaymentProof';
import { BookingDetails, MovementDetails } from './RecordDetails';
import { RescheduleBooking } from './RescheduleBooking';
import useBookingDetail from '../hooks/useBookingDetail';
import { PAYABLE_STATUSES } from '../utils/bookingStatus';
import { BOOKING_STATUS_LABELS } from '../utils/calendarBookings';
import { formatMoney } from '../../../shared/utils/formatNumber';
import { movementStatusLabel, PAYMENT_CHANNEL_LABELS, PAYMENT_STATE_LABELS } from '../utils/bookingForms';
import type { BookingData, BookingDetailProps } from '../interfaces/createBooking.interface';
import '../styles/BookingDetail.css';

// Filas de cada sección del skeleton: cliente, pago, reservas y movimientos.
const SKELETON_SECTIONS = [3, 4, 2, 2];

// Por qué no se puede cobrar un saldo pendiente: la reserva está cerrada o falta el permiso.
const blockedCollectionHint = (status: BookingData['status']): string => (
    PAYABLE_STATUSES.includes(status)
        ? 'No tienes permiso para registrar pagos (payment.confirmed).'
        : `La reserva está ${BOOKING_STATUS_LABELS[status].toLowerCase()}: ya no admite pagos.`
);

/** Panel lateral derecho no modal con el detalle de una reserva: cliente, pago, reservas del pago, movimientos y cobro del saldo. */
export const BookingDetail = (props: BookingDetailProps) => {
    const {
        shown, isClosing, handleAnimationEnd, openTicket, booking, isLoading, error, retry,
        form, setField, errors, handleSubmit, close, isSubmitting, submitError,
        confirmsOthers, surplus, canReturn,
        bookingActions, movementActions, isBookingDialogOpen, bookingDialog, closeBookingDialog, confirmBookingDialog,
        rescheduleTarget, closeReschedule, applyRescheduled,
        isProofOpen, proofTarget, closeProof, detailsTarget, closeDetails,
        isMovementOpen, movementTarget, movementReason, setMovementReason, closeMovement, submitMovement,
        canCollect, collectStatus, hasPending, paymentOptions, isLoadingPaymentTypes, retryPaymentTypes,
    } = useBookingDetail(props);

    if (!shown) return null;

    return (
        <aside className={`booking_panel ${isClosing ? 'is_closing' : ''}`} aria-label="Detalle de reserva" inert={isClosing} onAnimationEnd={handleAnimationEnd}>
            <header>
                <span className="icon"><CalendarDays size={20} /></span>
                <div>
                    <h2>Información de reserva</h2>
                    <p>{shown.branchName} · {shown.spaceName}</p>
                </div>
                <button type="button" className="close" onClick={close} disabled={isSubmitting} aria-label="Cerrar">
                    <X size={20} strokeWidth={2.5} />
                </button>
            </header>

            <div className="body" aria-busy={isLoading || isSubmitting}>
                {isLoading ? (
                    <div className="skeleton_loading" aria-label="Cargando reserva">
                        {SKELETON_SECTIONS.map((rows, section) => (
                            <div className="skeleton_section" key={section}>
                                <span className="skeleton title" />
                                <div className="skeleton_rows">
                                    {Array.from({ length: rows }, (_, row) => <span className="skeleton" key={row} />)}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : error ? (
                    <div className="panel_error" role="alert">
                        <p>{error || 'Error al cargar información de reserva.'}</p>
                        <Button type="button" text="Reintentar" icon={RefreshCw} color="secondary" onClick={retry} />
                    </div>
                ) : booking && (
                    <div className="booking_detail">
                        <FormSection title="Datos del cliente" icon={User}>
                            <div className="detail_facts">
                                <div>
                                    <dt>Nombre</dt>
                                    <dd>{[booking.client?.firstName, booking.client?.lastName].filter(Boolean).join(' ') || 'Sin nombre'}</dd>
                                </div>
                                <div>
                                    <dt>Teléfono</dt>
                                    <dd>{booking.client?.phone || '—'}</dd>
                                </div>
                                <div>
                                    <dt>Correo</dt>
                                    <dd>{booking.client?.email || '—'}</dd>
                                </div>
                            </div>
                        </FormSection>

                        <FormSection title="Pago" icon={Wallet}>
                            <div className={`detail_facts is_${booking.payment.status.toLowerCase()}`}>
                                <div>
                                    <dt>Recibo</dt>
                                    <dd>{booking.payment.receiptNumber}</dd>
                                </div>
                                <div>
                                    <dt>Monto</dt>
                                    <dd>{formatMoney(booking.payment.totalAmount, booking.payment.currency)}</dd>
                                </div>
                                <div>
                                    <dt>Descuento</dt>
                                    <dd>{formatMoney(booking.payment.discountAmount, booking.payment.currency)}</dd>
                                </div>
                                <div className="booking_detail_state">
                                    <dt>Estado</dt>
                                    <dd>{PAYMENT_STATE_LABELS[booking.payment.status]}</dd>
                                </div>
                                {hasPending &&
                                    <div className="booking_detail_state">
                                        <dt>Falta pagar</dt>
                                        <dd>{formatMoney(booking.payment.pendingAmount, booking.payment.currency)}</dd>
                                    </div>
                                }
                                {surplus > 0 &&
                                    <div>
                                        <dt>Sobrante por devolver</dt>
                                        <dd>{formatMoney(surplus, booking.payment.currency)}</dd>
                                    </div>
                                }
                            </div>
                        </FormSection>

                        <FormSection title="Reservas de este pago" icon={CalendarDays}>
                            <ul className="booking_detail_siblings">
                                {booking.payment.bookings.map((item) => (
                                    <li key={item.publicId} className={`status_${item.status.toLowerCase()}`} aria-current={item.publicId === booking.publicId || undefined}>
                                        <div className="item_main">
                                            <strong>{formatWeekdayMediumDate(item.bookingDate)}</strong>
                                            <small>{formatTime12(item.startTime)} – {formatTime12(item.endTime)}</small>
                                        </div>
                                        <span className="item_status">{BOOKING_STATUS_LABELS[item.status]}</span>
                                        <strong className="item_amount">{formatMoney(item.totalAmount, booking.payment.currency)}</strong>
                                        <BookingActionsMenu
                                            label={`Acciones de la reserva del ${formatWeekdayMediumDate(item.bookingDate)} a las ${formatTime12(item.startTime)}`}
                                            actions={bookingActions(item)}
                                            isDisabled={isSubmitting}
                                        />
                                    </li>
                                ))}
                            </ul>
                            {booking.cancellationReason && <p className="booking_detail_notes">{booking.cancellationReason}</p>}
                        </FormSection>

                        <FormSection title="Movimiento de Pagos" icon={History}>
                            {booking.payment.movements.length === 0 ? (
                                <p className="booking_detail_empty">Sin pagos registrados.</p>
                            ) : (
                                <ul className="booking_detail_payments">
                                    {booking.payment.movements.map((movement) => (
                                        <li key={movement.publicId} className={`status_${movement.status.toLowerCase()} direction_${movement.direction.toLowerCase()}`}>
                                            <div className="item_main">
                                                <strong>{movement.paymentTypeName ?? 'Pago'}</strong>
                                                <small>{PAYMENT_CHANNEL_LABELS[movement.channel]}{movement.gateway && ' · Mercado Pago'} · {formatDateTime(movement.paymentDate ?? movement.createdAt)}</small>
                                                {movement.statusReason && <small className="item_reason">{movement.statusReason}</small>}
                                            </div>
                                            <span className="item_status">{movementStatusLabel(movement)}</span>
                                            <strong className="item_amount">{movement.direction === 'OUT' && '− '}{formatMoney(movement.amount, booking.payment.currency)}</strong>
                                            <BookingActionsMenu
                                                label={`Acciones del pago de ${formatMoney(movement.amount, booking.payment.currency)}`}
                                                actions={movementActions(movement)}
                                                isDisabled={isSubmitting}
                                            />
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </FormSection>

                        {canCollect || canReturn ? (
                            <form className="booking_detail_collect" onSubmit={handleSubmit} noValidate aria-busy={isSubmitting}>
                                <FormSection title={canReturn ? 'Devolver sobrante' : 'Registrar pago'} icon={canReturn ? Undo2 : HandCoins}>
                                    <fieldset disabled={isSubmitting}>
                                        <FormRow>
                                            {!canReturn && <InputField name="booking_collect_amount" label="Monto recibido" numberOnly value={form.amount} onChange={(e) => setField('amount')(e.target.value)} placeholder="0.00" required error={errors.amount} />}
                                            <SelectField name="booking_collect_payment_type" label="Tipo de pago" value={form.payment_type_id} onChange={(e) => setField('payment_type_id')(String(e.target.value))} options={paymentOptions} placeholder={isLoadingPaymentTypes ? 'Cargando tipos de pago…' : 'Selecciona un tipo de pago'} disabled={isSubmitting || isLoadingPaymentTypes} required error={errors.payment_type_id} />
                                        </FormRow>
                                        {!isLoadingPaymentTypes && paymentOptions.length === 0 && (
                                            <div className="booking_detail_feedback" role="status">
                                                <span>No hay tipos de pago disponibles.</span>
                                                <Button type="button" text="Reintentar" icon={RefreshCw} color="secondary" size="sm" onClick={() => void retryPaymentTypes()} />
                                            </div>
                                        )}
                                        <p className="booking_detail_hint">{canReturn
                                            ? `Entrega ${formatMoney(surplus, booking.payment.currency)} al cliente en persona y regístralo aquí: quedará como devolución en los movimientos.`
                                            : `Puedes cobrar todo el saldo o solo una parte; lo que falte seguirá pendiente.${confirmsOthers ? ' El cobro confirma también las reservas pendientes de este pago.' : ''}`}</p>
                                    </fieldset>
                                </FormSection>
                                {submitError && <p className="booking_detail_error" role="alert">{submitError}</p>}
                                <FormActions>
                                    <Button text="Cerrar" icon={X} size="lg" color="secondary" type="button" onClick={close} disabled={isSubmitting} />
                                    <Button text="Ver ticket" icon={Receipt} size="lg" color="accent" type="button" onClick={openTicket} />
                                    <Button text={canReturn ? 'Registrar devolución' : 'Registrar pago'} icon={canReturn ? Undo2 : HandCoins} size="lg" type="submit" loading={isSubmitting} disabled={isLoadingPaymentTypes || paymentOptions.length === 0} />
                                </FormActions>
                            </form>
                        ) : (
                            <>
                                {hasPending && <p className="booking_detail_hint">{blockedCollectionHint(collectStatus)}</p>}
                                <FormActions>
                                    <Button text="Cerrar" icon={X} size="lg" color="secondary" type="button" onClick={close} />
                                    <Button text="Ver ticket" icon={Receipt} size="lg" color="accent" type="button" onClick={openTicket} />
                                </FormActions>
                            </>
                        )}
                    </div>
                )}
            </div>

            {booking && createPortal(<Dialog
                isOpen={isBookingDialogOpen}
                isLoading={isSubmitting}
                onClose={() => { if (!isSubmitting) closeBookingDialog(); }}
                title={bookingDialog?.status === 'NO_SHOW' ? '¿Marcar como no asistió?' : '¿Rechazar la reserva?'}
                description={!bookingDialog ? '' : bookingDialog.status === 'NO_SHOW'
                    ? `La reserva del ${formatWeekdayMediumDate(bookingDialog.item.bookingDate)} de ${formatTime12(bookingDialog.item.startTime)} a ${formatTime12(bookingDialog.item.endTime)} quedará como no asistida y conservará lo cobrado. Pero si puedes reprogramarlo.`
                    : `Se liberará el horario de ${formatTime12(bookingDialog.item.startTime)} a ${formatTime12(bookingDialog.item.endTime)} del ${formatWeekdayMediumDate(bookingDialog.item.bookingDate)} y su precio se restará del total del pago. Esta acción ya no se puede revertir.`}
                variant="danger"
                primaryAction={bookingDialog?.status === 'NO_SHOW'
                    ? { label: 'Marcar no asistió', icon: UserX, onClick: confirmBookingDialog }
                    : { label: 'Rechazar reserva', icon: CalendarX, onClick: confirmBookingDialog }}
                secondaryAction={{ label: 'Conservar', onClick: closeBookingDialog }}
            />, document.body)}

            {booking && rescheduleTarget && createPortal(
                <RescheduleBooking
                    booking={rescheduleTarget}
                    currency={booking.payment.currency}
                    paymentTotal={booking.payment.totalAmount}
                    onClose={closeReschedule}
                    onRescheduled={applyRescheduled}
                />,
                document.body,
            )}

            {booking && createPortal(
                <PaymentProof isOpen={isProofOpen} movement={proofTarget} currency={booking.payment.currency} onClose={closeProof} />,
                document.body,
            )}

            {createPortal(<>
                <MovementDetails target={detailsTarget} onClose={closeDetails} />
                <BookingDetails target={detailsTarget} onClose={closeDetails} />
            </>, document.body)}

            {booking && createPortal(<Dialog
                isOpen={isMovementOpen}
                isLoading={isSubmitting}
                onClose={() => { if (!isSubmitting) closeMovement(); }}
                title={movementTarget?.status === 'FAILED' ? '¿Rechazar el comprobante?' : '¿Reembolsar el pago?'}
                description={!movementTarget ? '' : movementTarget.status === 'FAILED'
                    ? `El comprobante de ${formatMoney(movementTarget.movement.amount, booking.payment.currency)} quedará rechazado y ese monto seguirá pendiente de pago.`
                    : `${movementTarget.movement.gateway ? 'Mercado Pago devolverá' : 'Se registrará como devuelto'} el cobro completo de ${formatMoney(movementTarget.movement.amount, booking.payment.currency)}${movementTarget.movement.gateway ? ' al medio de pago del cliente' : ''}. El estado de las reservas no cambia. Esta acción no se puede revertir.`}
                variant="danger"
                primaryAction={movementTarget?.status === 'FAILED'
                    ? { label: 'Rechazar comprobante', icon: BadgeX, onClick: submitMovement }
                    : { label: 'Reembolsar', icon: Undo2, onClick: submitMovement }}
                secondaryAction={{ label: 'Cancelar', onClick: closeMovement }}
            >
                <TextAreaField
                    name="movement_reason" label="Motivo (opcional)" value={movementReason} onChange={(e) => setMovementReason(e.target.value)} rows={3} maxLength={500} disabled={isSubmitting}
                    placeholder={movementTarget?.status === 'FAILED' ? 'Ej. el monto no coincide con el comprobante' : 'Ej. la sucursal canceló el horario'}
                />
            </Dialog>, document.body)}
        </aside>
    );
};

export default BookingDetail;
