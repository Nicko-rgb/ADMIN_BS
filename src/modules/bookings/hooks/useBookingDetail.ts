import { useEffect, useState } from 'react';
import type { AnimationEvent } from 'react';
import { handleApiError } from '../../../shared/utils/errorHandler';
import BookingService from '../service/bookingService';
import { useBookingStore } from '../store/bookingStore';
import { useEscapeKey } from './useEscapeKey';
import { useBookingPayment } from './useBookingPayment';
import type { BookingData, BookingDetailProps, ShownBookingDetail } from '../interfaces/createBooking.interface';

/**
 * Panel de detalle: conserva la reserva abierta hasta terminar la animación de salida, la carga
 * (y la vuelve a pedir si cambia su estado en el calendario) y controla su cobro.
 */
export const useBookingDetail = ({ bookingPublicId, spaceName, branchName, onClose }: BookingDetailProps) => {
    const [shown, setShown] = useState<ShownBookingDetail | null>(null);
    const [booking, setBooking] = useState<BookingData | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [attempt, setAttempt] = useState(0);

    if (bookingPublicId && bookingPublicId !== shown?.bookingPublicId) {
        setShown({ bookingPublicId, spaceName, branchName });
        setBooking(null);
        setError(null);
    }

    const shownId = shown?.bookingPublicId ?? null;
    const calendarStatus = useBookingStore((state) => state.bookings.find((item) => item.publicId === shownId)?.status);

    useEffect(() => {
        if (!shownId) return;
        const controller = new AbortController();
        BookingService.getDetail(shownId, controller.signal)
            .then((data) => { if (!controller.signal.aborted) setBooking(data); })
            .catch((err) => { if (!controller.signal.aborted) setError(handleApiError(err)); });
        return () => controller.abort();
    }, [shownId, calendarStatus, attempt]);

    const payment = useBookingPayment(booking, setBooking, onClose);
    const isClosing = !bookingPublicId;

    useEscapeKey(onClose, !isClosing && !payment.isSubmitting && !payment.isBookingDialogOpen && !payment.isMovementOpen && !payment.rescheduleTarget && !payment.detailsTarget);

    const retry = () => {
        setError(null);
        setAttempt((current) => current + 1);
    };

    // Desmonta el panel recién al terminar la animación de salida.
    const handleAnimationEnd = (event: AnimationEvent<HTMLElement>) => {
        if (!isClosing || event.target !== event.currentTarget) return;
        setShown(null);
        setBooking(null);
    };

    // Abre el ticket del pago en una pestaña nueva.
    const openTicket = () => {
        if (booking) window.open(`/bookings/ticket/${booking.payment.receiptNumber}`, '_blank', 'noopener');
    };

    return {
        shown, isClosing, handleAnimationEnd, openTicket,
        booking, isLoading: !booking && !error, error: booking ? null : error, retry,
        ...payment,
    };
};

export default useBookingDetail;
