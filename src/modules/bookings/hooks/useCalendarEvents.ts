import { useSocket } from '../../../shared/hooks/useSocket';
import { useBookingStore } from '../store/bookingStore';
import { useHolds } from './useHolds';
import type { BookingCalendarView, BookingDateRange } from '../interfaces/booking.interface';
import type { HoldData } from '../interfaces/hold.interface';

/** Mantiene el calendario al día por WebSocket: reservas en todas las vistas, holds solo en día y semana. */
export const useCalendarEvents = (spacePublicId: string | null, range: BookingDateRange, view: BookingCalendarView): HoldData[] => {
    const refreshDay = useBookingStore((state) => state.refreshDay);
    const reloadBookings = useBookingStore((state) => state.reloadBookings);
    const { holds, loadHolds, upsertHold, removeHold } = useHolds(view === 'month' ? null : spacePublicId, range);

    useSocket<HoldData>({ spacePublicId, startDate: range.start_date, endDate: range.end_date }, {
        'booking:created': ({ date }) => { void refreshDay(date); },
        'booking:updated': ({ date }) => { void refreshDay(date); },
        'booking:released': ({ date }) => { void refreshDay(date); },
        'hold:created': upsertHold,
        'hold:extended': upsertHold,
        'hold:released': removeHold,
    }, () => {
        loadHolds();
        void reloadBookings();
    });

    return holds;
};
