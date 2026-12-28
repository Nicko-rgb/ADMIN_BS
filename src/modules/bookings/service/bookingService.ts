import { apiService } from '../../../shared/utils/apiService';
import type { AdminBookingStatus, AdminMovementStatus, BookingData, RescheduleBookingPayload, CreateBookingPayload, RegisterBookingPaymentPayload } from '../interfaces/createBooking.interface';
import type { BookingDateRange } from '../interfaces/booking.interface';
import type { TicketData } from '../interfaces/ticket.interface';
import type { OccupancySlot } from '../interfaces/calendarBookings.interface';

class BookingService {
    /** Con `showAll` incluye también las reservas canceladas y rechazadas. */
    static async getSpaceOccupancy(spacePublicId: string, range: BookingDateRange, showAll: boolean, signal?: AbortSignal): Promise<OccupancySlot[]> {
        const res = await apiService.get(`/bookings/admin/spaces/${encodeURIComponent(spacePublicId)}/occupancy`, {
            params: { startDate: range.start_date, endDate: range.end_date, ...(showAll && { showAll: true }) }, signal,
        });
        return res.data.data;
    }

    static async getDetail(bookingPublicId: string, signal?: AbortSignal): Promise<BookingData> {
        const res = await apiService.get(`/bookings/admin/bookings/${encodeURIComponent(bookingPublicId)}`, { signal });
        return res.data.data;
    }

    static async getTicket(receiptNumber: string): Promise<TicketData> {
        const res = await apiService.get(`/bookings/admin/payments/${encodeURIComponent(receiptNumber)}/ticket`);
        return res.data.data;
    }

    static async register(spacePublicId: string, payload: CreateBookingPayload): Promise<{ data: BookingData; message: string }> {
        const res = await apiService.post(`/bookings/admin/spaces/${encodeURIComponent(spacePublicId)}`, payload);
        return { data: res.data.data, message: res.data.message };
    }

    /** Cobro posterior (ej. el saldo en la cancha). Devuelve la reserva con sus pagos actualizados. */
    static async registerPayment(bookingPublicId: string, payload: RegisterBookingPaymentPayload): Promise<{ data: BookingData; message: string }> {
        const res = await apiService.post(`/bookings/admin/bookings/${encodeURIComponent(bookingPublicId)}/payments`, payload);
        return { data: res.data.data, message: res.data.message };
    }

    static async updateStatus(bookingPublicId: string, status: AdminBookingStatus): Promise<{ data: BookingData; message: string }> {
        const res = await apiService.patch(`/bookings/admin/bookings/${encodeURIComponent(bookingPublicId)}/status-booking`, { status });
        return { data: res.data.data, message: res.data.message };
    }

    /** Reprograma fecha, horas y precio de la reserva; el precio ajusta el total del pago. */
    static async reschedule(bookingPublicId: string, payload: RescheduleBookingPayload): Promise<{ data: BookingData; message: string }> {
        const res = await apiService.patch(`/bookings/admin/bookings/${encodeURIComponent(bookingPublicId)}/reschedule`, payload);
        return { data: res.data.data, message: res.data.message };
    }

    /** Aprueba o rechaza un comprobante, o reembolsa un cobro. Devuelve una reserva del pago con el pago actualizado. */
    static async updateMovementStatus(movementPublicId: string, status: AdminMovementStatus, reason?: string): Promise<{ data: BookingData; message: string }> {
        const res = await apiService.patch(`/bookings/admin/movements/${encodeURIComponent(movementPublicId)}/status-movement`, status === 'FAILED' ? { status, reason } : { status });
        return { data: res.data.data, message: res.data.message };
    }
}

export default BookingService;
