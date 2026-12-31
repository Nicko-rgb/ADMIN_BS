import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowRight, CalendarClock } from 'lucide-react';
import { Button } from '../../../shared/components/Button';
import { FormActions, FormRow, InputField } from '../../../shared/components/FormComponents';
import { Modal } from '../../../shared/components/Modal';
import { usePermission } from '../../../shared/hooks/usePermission';
import { handleApiError } from '../../../shared/utils/errorHandler';
import { dateKey, formatTime12, formatWeekdayMediumDate } from '../../../shared/utils/formatDate';
import { formatMoney } from '../../../shared/utils/formatNumber';
import toast from '../../../shared/utils/toast';
import BookingService from '../service/bookingService';
import { bookingEndTime, parseAmountCents, toCents, toRescheduleForm, toReschedulePayload, validateRescheduleForm } from '../utils/bookingForms';
import type { BookingSlotForm, RescheduleBookingProps } from '../interfaces/createBooking.interface';
import '../styles/RescheduleBooking.css';

/** Modal para reprogramar una reserva dentro de su espacio: fecha, horas y precio, de A a B. Cambiar el precio exige `payment.create`. */
export const RescheduleBooking = ({ booking, currency, paymentTotal, onClose, onRescheduled }: RescheduleBookingProps) => {
    const can = usePermission();
    const [initial] = useState(() => toRescheduleForm(booking));
    const [form, setForm] = useState(initial);
    const [showErrors, setShowErrors] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const submitting = useRef(false);
    const today = dateKey(new Date());
    const canChangePrice = can('payment.create');

    const validation = validateRescheduleForm(form, initial, today);
    const errors = showErrors ? validation : {};
    const hasChanges = (Object.keys(form) as (keyof BookingSlotForm)[]).some((field) => form[field] !== initial[field]);
    const newPriceCents = parseAmountCents(form.total_amount);
    // Total del pago con el nuevo precio, solo si el precio cambia y es válido.
    const newPaymentTotal = newPriceCents !== null && form.total_amount !== initial.total_amount
        ? (toCents(paymentTotal) - toCents(booking.totalAmount) + newPriceCents) / 100
        : null;

    const setField = <K extends keyof BookingSlotForm>(name: K) => (value: BookingSlotForm[K]) => {
        if (!submitting.current) setForm((previous) => ({ ...previous, [name]: value }));
    };

    const close = () => {
        if (!submitting.current) onClose();
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (submitting.current || !hasChanges) return;
        setShowErrors(true);
        if (Object.keys(validation).length > 0) return;

        submitting.current = true;
        setIsSubmitting(true);
        try {
            const result = await BookingService.reschedule(booking.publicId, toReschedulePayload(form));
            toast.success(result.message);
            onRescheduled(result.data);
            onClose();
        } catch (err) {
            toast.error(handleApiError(err));
        } finally {
            submitting.current = false;
            setIsSubmitting(false);
        }
    };

    return (
        <Modal isOpen onClose={close} title="Reprogramar reserva" description="Cambia la fecha, el horario o el precio dentro del mismo espacio." icon={CalendarClock} isLoading={isSubmitting}>
            <form className="reschedule_booking" onSubmit={handleSubmit} noValidate aria-busy={isSubmitting}>
                <div className="reschedule_route">
                    <div className="reschedule_from">
                        <span>De</span>
                        <strong>{formatWeekdayMediumDate(booking.bookingDate)}</strong>
                        <small>{formatTime12(booking.startTime)} – {formatTime12(booking.endTime)} · {formatMoney(booking.totalAmount, currency)}</small>
                    </div>
                    <ArrowRight size={18} aria-hidden="true" />
                    <div className="reschedule_to">
                        <span>A</span>
                        <strong>{form.booking_date ? formatWeekdayMediumDate(form.booking_date) : '—'}</strong>
                        <small>
                            {form.start_time && form.end_time ? `${formatTime12(form.start_time)} – ${formatTime12(bookingEndTime(form.end_time))}` : '—'}
                            {newPriceCents === null ? '' : ` · ${formatMoney(form.total_amount, currency)}`}
                        </small>
                    </div>
                </div>

                <fieldset disabled={isSubmitting}>
                    <FormRow>
                        <InputField name="reschedule_date" label="Fecha" type="date" min={today} value={form.booking_date} onChange={(e) => setField('booking_date')(e.target.value)} required error={errors.booking_date} />
                        <InputField name="reschedule_price" label="Precio" numberOnly value={form.total_amount} onChange={(e) => setField('total_amount')(e.target.value)} placeholder="0.00" disabled={!canChangePrice} required error={errors.total_amount} />
                    </FormRow>
                    <FormRow>
                        <InputField name="reschedule_start_time" label="Hora de inicio" type="time" value={form.start_time} onChange={(e) => setField('start_time')(e.target.value)} required error={errors.start_time} />
                        <InputField name="reschedule_end_time" label="Hora de fin" type="time" value={form.end_time} onChange={(e) => setField('end_time')(e.target.value)} required error={errors.end_time} />
                    </FormRow>
                </fieldset>

                {newPaymentTotal !== null && (
                    <p className="reschedule_hint">El total del pago pasará de {formatMoney(paymentTotal, currency)} a {formatMoney(newPaymentTotal, currency)}.</p>
                )}
                {!canChangePrice && <p className="reschedule_hint">No tienes permiso para cambiar el precio (payment.create).</p>}
                <p className="reschedule_hint">Quedará como Reprogramada. Si el precio sube, la diferencia queda por cobrar; si baja de lo ya cobrado, el sobrante se devuelve desde el detalle.</p>
                {booking.status === 'NO_SHOW' && <p className="reschedule_hint">Para una reserva no asistida cambia la fecha o el horario.</p>}

                <FormActions>
                    <Button text="Cancelar" size="lg" color="secondary" type="button" onClick={close} disabled={isSubmitting} />
                    <Button text="Reprogramar" icon={CalendarClock} size="lg" type="submit" loading={isSubmitting} disabled={!hasChanges} />
                </FormActions>
            </form>
        </Modal>
    );
};

export default RescheduleBooking;
