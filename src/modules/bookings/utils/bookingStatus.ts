import type { BookingStatus } from '../interfaces/createBooking.interface';

// Mismos grupos que el backend (bookings/interfaces/booking.interface.ts); el backend tiene la última palabra.
export const ACTIVE_STATUSES: BookingStatus[] = ['PENDING', 'CONFIRMED', 'RESCHEDULED'];
export const PAYABLE_STATUSES: BookingStatus[] = [...ACTIVE_STATUSES, 'COMPLETED'];
export const RESCHEDULABLE_STATUSES: BookingStatus[] = ['CONFIRMED', 'RESCHEDULED', 'NO_SHOW'];
export const MARKABLE_STATUSES: BookingStatus[] = ['CONFIRMED', 'RESCHEDULED'];
