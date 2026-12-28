import { useEffect } from 'react';
import { useSocket } from '../../../shared/hooks/useSocket';
import { useBookingStore } from '../store/bookingStore';
import type { BookingDateRange } from '../interfaces/booking.interface';
import type { HoldData } from '../interfaces/hold.interface';

/** Mantiene el calendario al día por WebSocket: aplica los holds y vuelve a pedir el día de cada reserva. */
export const useCalendarEvents = (spacePublicId: string | null, range: BookingDateRange) => {
    const holds = useBookingStore((state) => state.holds);
    const refreshDay = useBookingStore((state) => state.refreshDay);
    const reloadBookings = useBookingStore((state) => state.reloadBookings);
    const upsertHold = useBookingStore((state) => state.upsertHold);
    const removeHold = useBookingStore((state) => state.removeHold);
    const dropExpiredHolds = useBookingStore((state) => state.dropExpiredHolds);

    // El evento del socket no trae el tipo de franja.
    const applyHold = (hold: Omit<HoldData, 'type'>) => upsertHold({ ...hold, type: 'HOLD' });

    useSocket<Omit<HoldData, 'type'>>({ spacePublicId, startDate: range.start_date, endDate: range.end_date }, {
        'booking:created': ({ date }) => { void refreshDay(date); },
        'booking:updated': ({ date }) => { void refreshDay(date); },
        'booking:released': ({ date }) => { void refreshDay(date); },
        'hold:created': applyHold,
        'hold:extended': applyHold,
        'hold:released': removeHold,
    }, () => { void reloadBookings(); });

    // Quita los holds al llegar su vencimiento.
    useEffect(() => {
        if (holds.length === 0) return;
        const nextExpiration = Math.min(...holds.map((hold) => Date.parse(hold.expiresAt)));
        const timer = setTimeout(dropExpiredHolds, Math.max(0, nextExpiration - Date.now()));
        return () => clearTimeout(timer);
    }, [holds, dropExpiredHolds]);
};
