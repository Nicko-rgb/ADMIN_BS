import { useEffect, useState } from 'react';
import { handleApiError } from '../../../shared/utils/errorHandler';
import BookingService from '../service/bookingService';
import { useBookingStore } from '../store/bookingStore';
import type { BookingData } from '../interfaces/createBooking.interface';

/** Trae el detalle de una reserva al abrirla y lo vuelve a pedir si cambia su estado en el calendario. */
export const useBookingDetail = (bookingPublicId: string) => {
    const calendarStatus = useBookingStore((state) => state.bookings.find((item) => item.publicId === bookingPublicId)?.status);
    const [booking, setBooking] = useState<BookingData | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        const controller = new AbortController();
        BookingService.getDetail(bookingPublicId, controller.signal)
            .then((data) => { if (!controller.signal.aborted) setBooking(data); })
            .catch((err) => { if (!controller.signal.aborted) setError(handleApiError(err)); });
        return () => controller.abort();
    }, [bookingPublicId, calendarStatus, attempt]);

    const retry = () => {
        setError(null);
        setAttempt((current) => current + 1);
    };

    return { booking, setBooking, error, retry };
};

export default useBookingDetail;
