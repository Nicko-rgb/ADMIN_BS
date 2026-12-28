import { create } from 'zustand';
import BookingService from '../service/bookingService';
import { handleApiError } from '../../../shared/utils/errorHandler';
import toast from '../../../shared/utils/toast';
import { holdKey, isHoldActive } from '../utils/calendarHolds';
import type { BookingDateRange, BookingStoreState } from '../interfaces/booking.interface';
import type { OccupancySlot } from '../interfaces/calendarBookings.interface';

/** Identifica la petición vigente: espacio + rango visible. */
export const bookingRangeKey = (spacePublicId: string | null, range: BookingDateRange): string =>
    `${spacePublicId ?? ''}|${range.start_date}|${range.end_date}`;

// Fuera del estado para no re-renderizar por cambios de control de la petición.
let requestVersion = 0;
let activeRequest: { spacePublicId: string; range: BookingDateRange } | null = null;
let activeController: AbortController | null = null;
// Última recarga pedida por fecha: descarta las respuestas que llegan desordenadas.
const dayVersions = new Map<string, number>();

const resetRequest = () => {
    requestVersion += 1;
    activeController?.abort();
    activeController = null;
    activeRequest = null;
};

const splitOccupancy = (slots: OccupancySlot[]) => ({
    bookings: slots.filter((slot) => slot.type === 'BOOKING'),
    holds: slots.filter((slot) => slot.type === 'HOLD'),
});

/**
 * Reservas y holds del espacio y rango visibles. Es la fuente de verdad del calendario;
 * la agrupación y el posicionamiento (slots) se derivan en `useBooking`.
 */
export const useBookingStore = create<BookingStoreState>((set, get) => ({
    spacePublicId: null,
    rangeKey: null,
    bookings: [],
    holds: [],
    status: 'idle',
    error: null,
    showAll: false,

    loadBookings: async (spacePublicId, range, options) => {
        if (!spacePublicId) {
            const state = get();
            if (state.spacePublicId === null && state.status === 'idle') return;
            resetRequest();
            set({ spacePublicId: null, rangeKey: null, bookings: [], holds: [], status: 'idle', error: null });
            return;
        }

        const key = bookingRangeKey(spacePublicId, range);
        const state = get();
        if (!options?.force && state.rangeKey === key && (state.status === 'loading' || state.status === 'ready')) return;

        resetRequest();
        const version = ++requestVersion;
        const controller = new AbortController();
        activeController = controller;
        activeRequest = { spacePublicId, range: { ...range } };

        // Nunca se muestran reservas del espacio/rango anterior durante la carga.
        set({ spacePublicId, rangeKey: key, bookings: [], holds: [], status: 'loading', error: null });

        try {
            const slots = await BookingService.getSpaceOccupancy(spacePublicId, range, get().showAll, controller.signal);
            if (version !== requestVersion) return;
            set({ ...splitOccupancy(slots), status: 'ready', error: null });
        } catch (error) {
            if (version !== requestVersion) return;
            set({ bookings: [], holds: [], status: 'error', error: handleApiError(error) });
        }
    },

    reloadBookings: async () => {
        if (!activeRequest) return;
        await get().loadBookings(activeRequest.spacePublicId, activeRequest.range, { force: true });
    },

    toggleShowAll: () => {
        set((state) => ({ showAll: !state.showAll }));
        void get().reloadBookings();
    },

    refreshDay: async (date) => {
        if (!activeRequest) return;
        const { spacePublicId, range } = activeRequest;
        if (date < range.start_date || date > range.end_date) return;
        const version = requestVersion;
        const dayVersion = (dayVersions.get(date) ?? 0) + 1;
        dayVersions.set(date, dayVersion);
        try {
            const slots = await BookingService.getSpaceOccupancy(spacePublicId, { start_date: date, end_date: date }, get().showAll);
            if (version !== requestVersion || dayVersion !== dayVersions.get(date)) return;
            const { bookings } = splitOccupancy(slots);
            set((state) => ({ bookings: [...state.bookings.filter((item) => item.date !== date), ...bookings] }));
        } catch (error) {
            toast.error(handleApiError(error));
        }
    },

    upsertHold: (hold) => set((state) => ({
        holds: [...state.holds.filter((item) => holdKey(item) !== holdKey(hold)), hold],
    })),

    removeHold: (hold) => set((state) => ({
        holds: state.holds.filter((item) => holdKey(item) !== holdKey(hold)),
    })),

    dropExpiredHolds: () => set((state) => ({ holds: state.holds.filter(isHoldActive) })),
}));
