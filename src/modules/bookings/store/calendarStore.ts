import { create } from 'zustand';
import { addDays, addMonths } from '../../../shared/utils/formatDate';
import type { CalendarStoreState } from '../interfaces/booking.interface';

// Selección y navegación del calendario; el árbol viene de `tenantStore`.
export const useCalendarStore = create<CalendarStoreState>((set) => ({
    branchId: null,
    spaceId: null,

    view: 'week',
    viewDate: new Date(),

    selectBranch: (publicId) => set({ branchId: publicId, spaceId: null }),
    selectSpace: (publicId) => set({ spaceId: publicId }),
    setView: (view) => set({ view }),
    selectDay: (date) => set({ viewDate: date }),

    goPrev: () => set((state) => ({
        viewDate: state.view === 'month'
            ? addMonths(state.viewDate, -1)
            : addDays(state.viewDate, state.view === 'day' ? -1 : -7),
    })),
    goNext: () => set((state) => ({
        viewDate: state.view === 'month'
            ? addMonths(state.viewDate, 1)
            : addDays(state.viewDate, state.view === 'day' ? 1 : 7),
    })),
    goPrevMonth: () => set((state) => ({ viewDate: addMonths(state.viewDate, -1) })),
    goNextMonth: () => set((state) => ({ viewDate: addMonths(state.viewDate, 1) })),
    goToday: () => set({ viewDate: new Date() }),
}));
