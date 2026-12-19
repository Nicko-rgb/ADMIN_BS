import type { BookingCalendarDay, CalendarClosedRange } from './booking.interface';
import type { BookingData } from './createBooking.interface';
import type { PositionedHold } from './hold.interface';

export interface PositionedBooking {
    booking: BookingData;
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
