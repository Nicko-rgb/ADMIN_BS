import type { BookingCalendarDay, CalendarClosedRange } from './booking.interface';
import type { BookingStatus } from './createBooking.interface';
import type { BookingSlot, HoldData, PositionedHold } from './hold.interface';

/** Reserva vigente con lo justo para pintarla y contarla en el calendario. */
export interface CalendarBooking extends BookingSlot {
    type: 'BOOKING';
    publicId: string;
    clientName: string | null;
    status: BookingStatus;
    price: string;
    currency: string | null;
}

/** Franja ocupada del espacio: una reserva o un hold. */
export type OccupancySlot = CalendarBooking | HoldData;

export interface PositionedBooking {
    booking: CalendarBooking;
    top: number;
    height: number;
    left: number;
    width: number;
}

/** Día listo para pintar en la grilla: huecos cerrados, reservas y holds posicionados. */
export interface PositionedBookingDay extends BookingCalendarDay {
    closedRanges: CalendarClosedRange[];
    bookings: PositionedBooking[];
    holds: PositionedHold[];
}
