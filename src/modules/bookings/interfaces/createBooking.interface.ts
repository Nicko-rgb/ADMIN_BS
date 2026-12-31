import type { LucideIcon } from 'lucide-react';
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

export type MovementStatus = 'AWAITING_APPROVAL' | 'PAID' | 'FAILED' | 'CANCELED' | 'REFUNDED';

/** Cambios de un movimiento desde el panel: aprobar o rechazar un comprobante, reembolsar un cobro. */
export type AdminMovementStatus = 'PAID' | 'FAILED' | 'REFUNDED';

/** Movimiento elegido para rechazar su comprobante o reembolsarlo. */
/** Movimiento completo del modal de detalle: personas, motivo, comprobante y datos de Mercado Pago. */
export interface MovementDetailsData extends PaymentMovementData {
    receiptNumber: string | null;
    currency: string | null;
    origin: 'CHECKOUT' | 'BALANCE';
    receivedBy: string | null;
    createdBy: string | null;
    updatedBy: string | null;
    updatedAt: string;
    gatewayPaymentId: string | null;
    gatewayMethod: string | null;
    gatewayStatusDetail: string | null;
    fee: string;
}

/** Foto actual de una reserva para el modal de detalle. */
export interface BookingDetailsData extends PaymentBookingItem {
    durationMinutes: number;
    spaceName: string | null;
    receiptNumber: string | null;
    currency: string | null;
    clientName: string | null;
    clientPhone: string | null;
    clientEmail: string | null;
    notes: string | null;
    cancellationReason: string | null;
    createdBy: string | null;
    createdAt: string;
    updatedBy: string | null;
    updatedAt: string;
}

/** Registro cuyo detalle está abierto: un movimiento o una reserva del pago. */
export interface DetailsTarget {
    kind: 'movement' | 'booking';
    publicId: string;
}

export interface RecordDetailsProps {
    target: DetailsTarget | null;
    onClose: () => void;
}

export interface MovementTarget {
    movement: PaymentMovementData;
    status: Exclude<AdminMovementStatus, 'PAID'>;
}

/** Opción del menú de acciones de una fila; sin `onClick` se muestra deshabilitada. */
export interface MenuAction {
    text: string;
    icon: LucideIcon;
    variant: string;
    onClick?: () => void;
}

/** Cobro de un pago: adelanto, saldo o pago único. */
export interface PaymentMovementData {
    publicId: string;
    paymentTypeId: number;
    paymentTypeName: string | null;
    channel: PaymentChannel;
    /** IN: cobro; OUT: devolución del sobrante. */
    direction: 'IN' | 'OUT';
    amount: string;
    status: MovementStatus;
    statusReason: string | null;
    /** Pasarela del cobro en línea (MERCADOPAGO); null en cobros manuales. */
    gateway: string | null;
    proofUrl: string | null;
    proofNumber: string | null;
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

export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'RESCHEDULED' | 'CANCELED' | 'COMPLETED' | 'NO_SHOW' | 'REJECTED';

/** Estados que asigna un administrador; CANCELED queda para el cliente. */
export type AdminBookingStatus = 'CONFIRMED' | 'COMPLETED' | 'NO_SHOW' | 'REJECTED';

/** Reserva elegida para un cambio de estado que pide confirmación. */
export interface BookingDialogTarget {
    item: PaymentBookingItem;
    status: 'REJECTED' | 'NO_SHOW';
}

/** Fecha, horas y precio de una reserva tal como se escriben en un formulario. */
export type BookingSlotForm = Pick<CreateBookingForm, 'booking_date' | 'start_time' | 'end_time' | 'total_amount'>;

export interface RescheduleBookingPayload {
    booking_date: string;
    start_time: string;
    end_time: string;
    total_amount: number;
}

export interface PaymentProofProps {
    isOpen: boolean;
    movement: PaymentMovementData | null;
    currency: string;
    onClose: () => void;
}

export interface RescheduleBookingProps {
    booking: PaymentBookingItem;
    /** Moneda y total del pago, para la vista previa del nuevo total. */
    currency: string;
    paymentTotal: string;
    onClose: () => void;
    onRescheduled: (booking: BookingData) => void;
}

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

export interface ReturnSurplusPayload {
    payment_type_id: number;
    channel: PaymentChannel;
}

export interface BookingDetailProps {
    bookingPublicId: string | null;
    spaceName: string;
    branchName: string;
    onClose: () => void;
}

export interface ShownBookingDetail {
    bookingPublicId: string;
    spaceName: string;
    branchName: string;
}

export interface CreateBookingContext {
    spacePublicId: string;
    spaceName: string;
    branchName: string;
    minDepositPercent: number | null;
    initialDate?: string;
    initialStartTime?: string;
    initialEndTime?: string;
}
