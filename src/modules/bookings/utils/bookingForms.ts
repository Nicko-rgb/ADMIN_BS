import type { FormErrors } from '../../../shared/utils/forms';
import type {
    BookingPaymentState, BookingPaymentStatus, BookingSlotForm, CreateBookingForm, CreateBookingPayload,
    PaymentBookingItem, PaymentChannel, PaymentMovementData, RegisterBookingPaymentForm, RegisterBookingPaymentPayload, ReturnSurplusPayload,
    RescheduleBookingPayload,
} from '../interfaces/createBooking.interface';

/* ── Montos y horas ──────────────────────────────────────────────────────── */

const AMOUNT_PATTERN = /^\d+(\.\d{1,2})?$/;
const MAX_AMOUNT_CENTS = 9999999999;
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Importe escrito por el usuario → céntimos enteros; null si no es un importe positivo válido (máx. 2 decimales). */
export const parseAmountCents = (value: string): number | null => {
    const text = value.trim();
    if (!AMOUNT_PATTERN.test(text)) return null;
    const cents = Math.round(Number(text) * 100);
    return cents > 0 && cents <= MAX_AMOUNT_CENTS ? cents : null;
};

export const toCents = (amount: string | number): number => Math.round(Number(amount) * 100);

// Valor de un input de monto: sin separador de miles.
export const formatCents = (cents: number): string => (cents / 100).toFixed(2);

// El input time representa medianoche como 00:00; el backend usa 24:00 al cerrar el día.
export const bookingEndTime = (value: string) => value === '00:00' ? '24:00' : value;

// Inverso de bookingEndTime: '24:00' del backend se muestra como 00:00 en el input time.
export const toTimeInput = (value: string) => value === '24:00' ? '00:00' : value;

const isPaymentTypeId = (value: string) => Number.isSafeInteger(Number(value)) && Number(value) > 0;

/* ── Etiquetas y opciones de pago ────────────────────────────────────────── */

export const INITIAL_PAYMENT_OPTIONS: { value: BookingPaymentStatus; label: string }[] = [
    { value: 'PENDING', label: 'Pendiente (no se cobró nada)' },
    { value: 'DEPOSIT', label: 'Adelanto' },
    { value: 'PAID', label: 'Pago completo' },
];

export const PAYMENT_STATE_LABELS: Record<BookingPaymentState, string> = {
    PENDING: 'PENDIENTE', PARTIAL: 'ADELANTO', PAID: 'PAGADO', CANCELED: 'CANCELADO',
};

export const PAYMENT_CHANNEL_LABELS: Record<PaymentChannel, string> = { ONLINE: 'En línea', PRESENCIAL: 'Presencial' };

// Canal de todos los cobros que se registran desde el panel.
export const ADMIN_PAYMENT_CHANNEL: PaymentChannel = 'PRESENCIAL';

export const MOVEMENT_STATUS_LABELS: Record<PaymentMovementData['status'], string> = {
    AWAITING_APPROVAL: 'Por aprobar', PAID: 'Cobrado', FAILED: 'Rechazado', CANCELED: 'Cancelado', REFUNDED: 'Reembolsado',
};

// Un cobro de Mercado Pago sin resolver está en proceso, no por aprobar; una salida es un sobrante devuelto.
export const movementStatusLabel = ({ gateway, status, direction }: Pick<PaymentMovementData, 'gateway' | 'status' | 'direction'>) =>
    (direction === 'OUT' ? 'Sobrante devuelto' : gateway && status === 'AWAITING_APPROVAL' ? 'En proceso' : MOVEMENT_STATUS_LABELS[status]);

/* ── Fecha, horas y precio (compartido por crear y reprogramar) ──────────── */

/** Fecha válida, hora de fin posterior al inicio y precio positivo con hasta 2 decimales. */
export const validateSlotForm = (form: BookingSlotForm): FormErrors<BookingSlotForm> => {
    const errors: FormErrors<BookingSlotForm> = {};
    const date = new Date(`${form.booking_date}T00:00:00Z`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(form.booking_date) || !Number.isFinite(date.getTime())
        || form.booking_date.startsWith('0000-') || date.toISOString().slice(0, 10) !== form.booking_date) {
        errors.booking_date = 'Selecciona una fecha válida';
    }
    if (!TIME_PATTERN.test(form.start_time)) errors.start_time = 'Selecciona la hora de inicio';
    if (!TIME_PATTERN.test(form.end_time)) errors.end_time = 'Selecciona la hora de fin';
    if (!errors.start_time && !errors.end_time && bookingEndTime(form.end_time) <= form.start_time) {
        errors.end_time = 'La hora de fin debe ser posterior al inicio';
    }
    if (parseAmountCents(form.total_amount) === null) errors.total_amount = 'Ingresa un precio positivo con hasta 2 decimales';
    return errors;
};

/* ── Nueva reserva ───────────────────────────────────────────────────────── */

export const emptyBookingForm = (date = '', startTime = '', endTime = ''): CreateBookingForm => ({
    first_name: '', last_name: '', phone: '', email: '', booking_date: date,
    start_time: startTime, end_time: endTime, total_amount: '', payment_type_id: '',
    payment_status: 'PENDING', deposit_amount: '', notes: '',
});

/** Saldo que queda por cobrar en la cancha, o null si total/adelanto aún no son válidos. */
export const depositBalance = (form: CreateBookingForm): string | null => {
    const total = parseAmountCents(form.total_amount);
    const deposit = parseAmountCents(form.deposit_amount);
    return total !== null && deposit !== null && deposit < total ? formatCents(total - deposit) : null;
};

/** Adelanto mínimo según el porcentaje de la sucursal, redondeado al centavo hacia arriba; null sin mínimo o sin precio válido. */
export const minDepositCents = (form: CreateBookingForm, percent: number | null): number | null => {
    const total = parseAmountCents(form.total_amount);
    return percent == null || total === null ? null : Math.ceil((total * percent) / 100);
};

export const validateBookingForm = (form: CreateBookingForm, minDepositPercent: number | null): FormErrors<CreateBookingForm> => {
    const errors: FormErrors<CreateBookingForm> = validateSlotForm(form);
    for (const field of ['first_name', 'last_name'] as const) {
        const value = form[field].trim();
        if (value.length < 2 || value.length > 100) errors[field] = 'Ingresa entre 2 y 100 caracteres';
    }
    const phone = form.phone.trim();
    if (!/^\+?[0-9][0-9 ()-]*$/.test(phone) || phone.length > 20) errors.phone = 'Ingresa un teléfono válido (máximo 20 caracteres)';
    const email = form.email.trim();
    if (email && (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 100)) errors.email = 'Ingresa un correo válido';

    const total = parseAmountCents(form.total_amount);
    if (form.payment_status === 'DEPOSIT') {
        const deposit = parseAmountCents(form.deposit_amount);
        if (deposit === null) errors.deposit_amount = 'Ingresa un adelanto positivo con hasta 2 decimales';
        else if (total !== null && deposit >= total) errors.deposit_amount = 'El adelanto debe ser menor al precio total; si se cobró todo, elige "Pago completo"';
        else {
            const min = minDepositCents(form, minDepositPercent);
            if (min !== null && deposit < min) errors.deposit_amount = `El adelanto mínimo de la sucursal es ${formatCents(min)} (${minDepositPercent} %)`;
        }
    }
    if (form.payment_status !== 'PENDING' && !isPaymentTypeId(form.payment_type_id)) errors.payment_type_id = 'Selecciona un tipo de pago';
    if (form.notes.trim().length > 2000) errors.notes = 'Máximo 2000 caracteres';
    return errors;
};

export const toCreateBookingPayload = (form: CreateBookingForm): CreateBookingPayload => ({
    client: {
        first_name: form.first_name.trim(), last_name: form.last_name.trim(),
        phone: form.phone.trim(), email: form.email.trim() || null,
    },
    booking_date: form.booking_date,
    start_time: form.start_time,
    end_time: bookingEndTime(form.end_time),
    total_amount: Number(form.total_amount),
    payment_status: form.payment_status,
    ...(form.payment_status !== 'PENDING' ? { payment_type_id: Number(form.payment_type_id), channel: ADMIN_PAYMENT_CHANNEL } : {}),
    ...(form.payment_status === 'DEPOSIT' ? { deposit_amount: Number(form.deposit_amount.trim()) } : {}),
    notes: form.notes.trim() || null,
});

/* ── Registrar pago ──────────────────────────────────────────────────────── */

/** El formulario empieza con el saldo completo como monto sugerido. */
export const emptyPaymentForm = (pendingAmount: string): RegisterBookingPaymentForm => ({
    amount: toCents(pendingAmount) > 0 ? formatCents(toCents(pendingAmount)) : '',
    payment_type_id: '',
});

export const validatePaymentForm = (form: RegisterBookingPaymentForm, pendingAmount: string): FormErrors<RegisterBookingPaymentForm> => {
    const errors: FormErrors<RegisterBookingPaymentForm> = {};
    const cents = parseAmountCents(form.amount);
    const pending = toCents(pendingAmount);
    if (cents === null) errors.amount = 'Ingresa un monto positivo con hasta 2 decimales';
    else if (cents > pending) errors.amount = `El monto no puede superar el saldo pendiente (${formatCents(pending)})`;
    if (!isPaymentTypeId(form.payment_type_id)) errors.payment_type_id = 'Selecciona un tipo de pago';
    return errors;
};

export const toPaymentPayload = (form: RegisterBookingPaymentForm): RegisterBookingPaymentPayload => ({
    amount: Number(form.amount.trim()),
    payment_type_id: Number(form.payment_type_id),
    channel: ADMIN_PAYMENT_CHANNEL,
});

export const toReturnPayload = (form: RegisterBookingPaymentForm): ReturnSurplusPayload => ({
    payment_type_id: Number(form.payment_type_id),
    channel: ADMIN_PAYMENT_CHANNEL,
});

/* ── Reprogramar ─────────────────────────────────────────────────────────── */

// Formulario prellenado con la fecha, horas y precio actuales de la reserva.
export const toRescheduleForm = (booking: PaymentBookingItem): BookingSlotForm => ({
    booking_date: booking.bookingDate,
    start_time: booking.startTime,
    end_time: toTimeInput(booking.endTime),
    total_amount: formatCents(toCents(booking.totalAmount)),
});

/** Validación de fecha, horas y precio más: una fecha nueva no puede ser pasada. */
export const validateRescheduleForm = (form: BookingSlotForm, initial: BookingSlotForm, today: string): FormErrors<BookingSlotForm> => {
    const errors = validateSlotForm(form);
    if (!errors.booking_date && form.booking_date !== initial.booking_date && form.booking_date < today) {
        errors.booking_date = 'La fecha no puede ser pasada';
    }
    return errors;
};

export const toReschedulePayload = (form: BookingSlotForm): RescheduleBookingPayload => ({
    booking_date: form.booking_date,
    start_time: form.start_time,
    end_time: bookingEndTime(form.end_time),
    total_amount: Number(form.total_amount),
});
