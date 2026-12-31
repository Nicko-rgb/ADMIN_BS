import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { CalendarDays, History, RefreshCw } from 'lucide-react';
import { Modal } from '../../../shared/components/Modal';
import Button from '../../../shared/components/Button';
import { formatDateTime, formatTime12, formatWeekdayMediumDate } from '../../../shared/utils/formatDate';
import { formatMoney } from '../../../shared/utils/formatNumber';
import { handleApiError } from '../../../shared/utils/errorHandler';
import BookingService from '../service/bookingService';
import { movementStatusLabel, PAYMENT_CHANNEL_LABELS } from '../utils/bookingForms';
import { BOOKING_STATUS_LABELS } from '../utils/calendarBookings';
import type { BookingDetailsData, MovementDetailsData, RecordDetailsProps } from '../interfaces/createBooking.interface';
import '../styles/RecordDetails.css';

const ORIGIN_LABELS = { CHECKOUT: 'Al reservar', BALANCE: 'Pago del saldo' };

// Carga el detalle del registro abierto; se reinicia al cambiar de registro.
const useRecordDetails = <T,>(publicId: string | null, load: (publicId: string) => Promise<T>) => {
    const [attempt, setAttempt] = useState(0);
    const [result, setResult] = useState<{ key: string; data: T | null; error: string | null } | null>(null);
    const key = `${publicId}:${attempt}`;

    useEffect(() => {
        if (!publicId) return;
        let active = true;
        load(publicId)
            .then((data) => { if (active) setResult({ key, data, error: null }); })
            .catch((err) => { if (active) setResult({ key, data: null, error: handleApiError(err) }); });
        return () => { active = false; };
    }, [publicId, load, key]);

    const current = result?.key === key ? result : null;
    return { data: current?.data ?? null, error: current?.error ?? null, retry: () => setAttempt((value) => value + 1) };
};

// Dato del detalle; sin valor muestra un guion.
const Fact = ({ label, value, wide }: { label: string; value: ReactNode; wide?: boolean }) => (
    <div className={wide ? 'is_wide' : undefined}>
        <dt>{label}</dt>
        <dd>{value || '—'}</dd>
    </div>
);

const DetailsBody = ({ error, isLoading, retry, children }: { error: string | null; isLoading: boolean; retry: () => void; children: ReactNode }) => {
    if (error) {
        return (
            <div className="record_details_error" role="alert">
                <p>{error}</p>
                <Button type="button" text="Reintentar" icon={RefreshCw} color="secondary" size="sm" onClick={retry} />
            </div>
        );
    }
    if (isLoading) return <div className="record_details_loading" aria-label="Cargando detalle">{Array.from({ length: 6 }, (_, i) => <span className="skeleton" key={i} />)}</div>;
    return <div className="record_details">{children}</div>;
};

/** Modal con todos los datos de un movimiento del pago: quién lo registró, recibió y modificó, motivo y Mercado Pago. */
export const MovementDetails = ({ target, onClose }: RecordDetailsProps) => {
    const publicId = target?.kind === 'movement' ? target.publicId : null;
    const { data: movement, error, retry } = useRecordDetails<MovementDetailsData>(publicId, BookingService.getMovementDetails);
    const currency = movement?.currency ?? 'PEN';

    return (
        <Modal isOpen={!!publicId} onClose={onClose} title="Detalle del movimiento" description={movement?.receiptNumber ? `Pago ${movement.receiptNumber}` : undefined} icon={History}>
            <DetailsBody error={error} isLoading={!movement} retry={retry}>
                {movement && (
                    <>
                        <section>
                            <h3>Movimiento</h3>
                            <dl>
                                <Fact label="Tipo" value={movement.direction === 'OUT' ? 'Devolución' : 'Cobro'} />
                                <Fact label="Monto" value={`${movement.direction === 'OUT' ? '− ' : ''}${formatMoney(movement.amount, currency)}`} />
                                <Fact label="Método" value={movement.paymentTypeName} />
                                <Fact label="Estado" value={movementStatusLabel(movement)} />
                                <Fact label="Canal" value={PAYMENT_CHANNEL_LABELS[movement.channel]} />
                                <Fact label="Origen" value={ORIGIN_LABELS[movement.origin]} />
                                <Fact label="Fecha de pago" value={movement.paymentDate && formatDateTime(movement.paymentDate)} />
                                <Fact label="N.º de operación" value={movement.proofNumber} />
                                {movement.statusReason && <Fact label="Motivo" value={movement.statusReason} wide />}
                            </dl>
                        </section>

                        <section>
                            <h3>Responsables</h3>
                            <dl>
                                <Fact label="Registrado por" value={movement.createdBy} />
                                <Fact label="Registrado el" value={formatDateTime(movement.createdAt)} />
                                <Fact label="Recibido por" value={movement.receivedBy} />
                                <Fact label="Última acción por" value={movement.updatedBy} />
                                <Fact label="Última modificación" value={formatDateTime(movement.updatedAt)} />
                            </dl>
                        </section>

                        {movement.gateway && (
                            <section>
                                <h3>Mercado Pago</h3>
                                <dl>
                                    <Fact label="ID del pago" value={movement.gatewayPaymentId} />
                                    <Fact label="Método" value={movement.gatewayMethod} />
                                    <Fact label="Detalle del estado" value={movement.gatewayStatusDetail} />
                                    <Fact label="Comisión" value={formatMoney(movement.fee, currency)} />
                                </dl>
                            </section>
                        )}
                    </>
                )}
            </DetailsBody>
        </Modal>
    );
};

/** Modal con la foto actual de una reserva del pago: horario, estado, cliente, notas, motivo y responsables. */
export const BookingDetails = ({ target, onClose }: RecordDetailsProps) => {
    const publicId = target?.kind === 'booking' ? target.publicId : null;
    const { data: booking, error, retry } = useRecordDetails<BookingDetailsData>(publicId, BookingService.getBookingDetails);

    return (
        <Modal isOpen={!!publicId} onClose={onClose} title="Detalle de la reserva" description={booking?.receiptNumber ? `Pago ${booking.receiptNumber}` : undefined} icon={CalendarDays}>
            <DetailsBody error={error} isLoading={!booking} retry={retry}>
                {booking && (
                    <>
                        <section>
                            <h3>Reserva</h3>
                            <dl>
                                <Fact label="Fecha" value={formatWeekdayMediumDate(booking.bookingDate)} />
                                <Fact label="Horario" value={`${formatTime12(booking.startTime)} – ${formatTime12(booking.endTime)} (${booking.durationMinutes} min)`} />
                                <Fact label="Espacio" value={booking.spaceName} />
                                <Fact label="Precio" value={formatMoney(booking.totalAmount, booking.currency ?? 'PEN')} />
                                <Fact label="Estado" value={BOOKING_STATUS_LABELS[booking.status]} />
                                {booking.notes && <Fact label="Notas" value={booking.notes} wide />}
                                {booking.cancellationReason && <Fact label="Motivo de rechazo" value={booking.cancellationReason} wide />}
                            </dl>
                        </section>

                        <section>
                            <h3>Cliente</h3>
                            <dl>
                                <Fact label="Nombre" value={booking.clientName} />
                                <Fact label="Teléfono" value={booking.clientPhone} />
                                <Fact label="Correo" value={booking.clientEmail} wide />
                            </dl>
                        </section>

                        <section>
                            <h3>Responsables</h3>
                            <dl>
                                <Fact label="Registrada por" value={booking.createdBy} />
                                <Fact label="Registrada el" value={formatDateTime(booking.createdAt)} />
                                <Fact label="Última acción por" value={booking.updatedBy} />
                                <Fact label="Última modificación" value={formatDateTime(booking.updatedAt)} />
                            </dl>
                        </section>
                    </>
                )}
            </DetailsBody>
        </Modal>
    );
};
