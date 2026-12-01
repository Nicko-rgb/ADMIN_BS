import { create } from 'zustand';
import ContextService from '../../../shared/service/contextService';
import { handleApiError } from '../../../shared/utils/errorHandler';
import { addDays, addMonths } from '../../../shared/utils/formatDate';
import type { CalendarStoreState } from '../interfaces/booking.interface';

/**
 * Estado global del calendario de reservas. Vive fuera de React para compartir
 * árbol, selección y navegación entre la página y sus componentes sin depender
 * de la jerarquía. Los datos derivados se calculan en `useCalendar`.
 */
export const useCalendarStore = create<CalendarStoreState>((set, get) => ({
    tree: null,
    treeStatus: 'idle',
    treeError: null,
    requestedTenant: null,

    branchId: null,
    spaceId: null,

    view: 'week',
    viewDate: new Date(),

    // Un árbol por tenant: cambiar de sucursal dentro del mismo tenant no lo vuelve a pedir.
    loadTree: async (tenantId, options) => {
        const state = get();
        const isSameTenant = state.requestedTenant === tenantId;
        if (!options?.force && isSameTenant && (state.treeStatus === 'loading' || state.treeStatus === 'ready')) return;

        set({
            requestedTenant: tenantId,
            tree: isSameTenant ? state.tree : null,
            treeStatus: 'loading',
            treeError: null,
        });

        try {
            const tree = await ContextService.getContext(tenantId);
            if (get().requestedTenant !== tenantId) return;
            set({ tree, treeStatus: 'ready', treeError: null });
        } catch (error) {
            if (get().requestedTenant !== tenantId) return;
            set({ tree: null, treeStatus: 'error', treeError: handleApiError(error) });
        }
    },

    // Árbol inyectado sin endpoint — sólo se usa para estados locales (sin URL).
    setTree: (tree, error = null) => set({
        tree,
        treeStatus: error ? 'error' : 'ready',
        treeError: error,
        requestedTenant: null,
    }),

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
