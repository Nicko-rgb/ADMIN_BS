import { apiService } from '../../../shared/utils/apiService';
import type { AdminBookingStatus, BookingData, CreateBookingPayload, RegisterBookingPaymentPayload } from '../interfaces/createBooking.interface';
import type { BookingDateRange } from '../interfaces/booking.interface';
import type { OccupancySlot } from '../interfaces/calendarBookings.interface';

class BookingService {
    static async getSpaceOccupancy(spacePublicId: string, range: BookingDateRange, signal?: AbortSignal): Promise<OccupancySlot[]> {
        const res = await apiService.get(`/bookings/admin/spaces/${encodeURIComponent(spacePublicId)}/occupancy`, {
            params: { startDate: range.start_date, endDate: range.end_date }, signal,
        });
        return res.data.data;
    }

    static async getDetail(bookingPublicId: string, signal?: AbortSignal): Promise<BookingData> {
        const res = await apiService.get(`/bookings/admin/bookings/${encodeURIComponent(bookingPublicId)}`, { signal });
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
        const res = await apiService.patch(`/bookings/admin/bookings/${encodeURIComponent(bookingPublicId)}/status`, { status });
        return { data: res.data.data, message: res.data.message };
    }
}

export default BookingService;
