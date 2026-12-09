import { create } from 'zustand';

interface PageTourState {
    completed: Record<string, boolean>;
    markCompleted: (pageKey: string) => void;
}

// Tours de página ya vistos por el usuario en esta sesión.
export const usePageTourStore = create<PageTourState>((set) => ({
    completed: {},
    markCompleted: (pageKey) => set((state) => ({ completed: { ...state.completed, [pageKey]: true } })),
}));
