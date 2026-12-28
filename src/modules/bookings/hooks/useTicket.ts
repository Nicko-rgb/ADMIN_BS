import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getApiErrorStatus, handleApiError } from '../../../shared/utils/errorHandler';
import BookingService from '../service/bookingService';
import type { TicketBookingItem, TicketData, TicketErrorStatus } from '../interfaces/ticket.interface';

// Ticket de un pago por su código de recibo (param de la ruta).
export const useTicket = () => {
    const { receiptNumber = '' } = useParams<{ receiptNumber: string }>();
    const navigate = useNavigate();
    const [ticket, setTicket] = useState<TicketData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [errorStatus, setErrorStatus] = useState<TicketErrorStatus | null>(null);
    const [errorMessage, setErrorMessage] = useState('');
    const [reloadToken, setReloadToken] = useState(0);

    useEffect(() => {
        let active = true;
        BookingService.getTicket(receiptNumber)
            .then((data) => {
                if (active) setTicket(data);
            })
            .catch((err) => {
                if (!active) return;
                const status = getApiErrorStatus(err);
                setErrorStatus(status === 404 ? 'not_found' : status === 403 ? 'forbidden' : 'unknown');
                setErrorMessage(handleApiError(err));
            })
            .finally(() => {
                if (active) setIsLoading(false);
            });
        return () => { active = false; };
    }, [receiptNumber, reloadToken]);

    // Reservas agrupadas por fecha, en el orden en que llegan (fecha y hora).
    const bookingsByDate = useMemo(() => Object.entries((ticket?.bookings ?? []).reduce<Record<string, TicketBookingItem[]>>((groups, booking) => {
        (groups[booking.bookingDate] ??= []).push(booking);
        return groups;
    }, {})), [ticket]);

    const retry = () => {
        setIsLoading(true);
        setErrorStatus(null);
        setReloadToken((token) => token + 1);
    };

    const print = () => window.print();
    const goBack = () => navigate(-1);

    return { receiptNumber, ticket, bookingsByDate, isLoading, errorStatus, errorMessage, retry, print, goBack };
};

export default useTicket;
