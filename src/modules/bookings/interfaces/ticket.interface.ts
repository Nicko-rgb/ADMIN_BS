import type { BookingPaymentData, PaymentBookingItem } from './createBooking.interface';

export interface TicketBookingItem extends PaymentBookingItem {
    spaceName: string | null;
}

/** Empresa y sucursal que emiten el ticket. */
export interface TicketIssuer {
    companyName: string | null;
    document: string | null;
    sucursalName: string | null;
    address: string | null;
    phone: string | null;
}

export interface TicketClient {
    firstName: string | null;
    lastName: string | null;
    phone: string | null;
    email: string | null;
}

/** Pago completo para el ticket: totales, deuda, reservas con su espacio y solo los movimientos cobrados. */
export interface TicketData extends Omit<BookingPaymentData, 'bookings'> {
    issuedAt: string;
    issuer: TicketIssuer;
    client: TicketClient | null;
    bookings: TicketBookingItem[];
}

export type TicketErrorStatus = 'not_found' | 'forbidden' | 'unknown';
