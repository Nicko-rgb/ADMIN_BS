/**
 * Cómo llega el pago al registrar la reserva:
 *   PENDING → no se cobró nada · DEPOSIT → se cobró un adelanto · PAID → se cobró el total.
 */
export type BookingPaymentStatus = 'PENDING' | 'DEPOSIT' | 'PAID';

/** Canal por el que entró un cobro, independiente del tipo de pago. */
export type PaymentChannel = 'ONLINE' | 'PRESENCIAL';

/** Estado de cobro de la reserva, derivado por el backend de sus pagos. */
export type BookingPaymentState = 'PENDING' | 'PARTIAL' | 'PAID' | 'CANCELED';

export interface CreateBookingForm {
    first_name: string;
    last_name: string;
    phone: string;
    email: string;
    booking_date: string;
    start_time: string;
    end_time: string;
    total_amount: string;
    /** Solo se usa si se cobró algo (`DEPOSIT` o `PAID`). */
    payment_type_id: string;
    payment_status: BookingPaymentStatus;
    /** Solo se usa con `payment_status = DEPOSIT`. */
    deposit_amount: string;
    notes: string;
}

export interface CreateBookingPayload {
    client: { first_name: string; last_name: string; phone: string; email: string | null };
    booking_date: string;
    start_time: string;
    end_time: string;
    total_amount: number;
    payment_type_id?: number;
    channel?: PaymentChannel;
    payment_status: BookingPaymentStatus;
    deposit_amount?: number;
    notes: string | null;
}

/** Cobro de un pago: adelanto, saldo o pago único. */
export interface PaymentMovementData {
    publicId: string;
    paymentTypeId: number;
    paymentTypeName: string | null;
    channel: PaymentChannel;
    amount: string;
    status: 'AWAITING_APPROVAL' | 'PAID' | 'FAILED' | 'CANCELED' | 'REFUNDED';
    paymentDate: string | null;
    createdAt: string;
}

/** Reserva incluida en un pago. */
export interface PaymentBookingItem {
    publicId: string;
    bookingDate: string;
    startTime: string;
    endTime: string;
    status: BookingStatus;
    totalAmount: string;
}

/** Pago (recibo) de la reserva, con sus montos calculados por el backend. */
export interface BookingPaymentData {
    publicId: string;
    receiptNumber: string;
    currency: string;
    discountAmount: string;
    totalAmount: string;
    paidAmount: string;
    pendingAmount: string;
    status: BookingPaymentState;
    /** Todas las reservas del pago, incluida la consultada. */
    bookings: PaymentBookingItem[];
    movements: PaymentMovementData[];
}

export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'CANCELED' | 'COMPLETED' | 'NO_SHOW' | 'REJECTED';

/** Estados que asigna un administrador; CANCELED queda para el cliente. */
export type AdminBookingStatus = 'CONFIRMED' | 'REJECTED';

export interface BookingData {
    publicId: string;
    bookingDate: string;
    startTime: string;
    endTime: string;
    durationMinutes: number;
    status: BookingStatus;
    totalAmount: string;
    notes: string | null;
    cancellationReason: string | null;
    createdAt: string;
    client: { publicId: string; firstName: string | null; lastName: string | null; phone: string | null; email: string | null } | null;
    payment: BookingPaymentData;
}

/** Cobro posterior de una reserva — el saldo completo o una parte. */
export interface RegisterBookingPaymentForm {
    amount: string;
    payment_type_id: string;
}

export interface RegisterBookingPaymentPayload {
    amount: number;
    payment_type_id: number;
    channel: PaymentChannel;
}

export interface BookingDetailContext {
    bookingPublicId: string;
    spaceName: string;
    branchName: string;
}

export interface CreateBookingContext {
    spacePublicId: string;
    spaceName: string;
    branchName: string;
    initialDate?: string;
    initialStartTime?: string;
    initialEndTime?: string;
}
