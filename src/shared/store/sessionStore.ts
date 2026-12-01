import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { SessionData, SessionState } from '../interfaces/session.interface';

const EMPTY_SESSION: SessionData = { token: null, user: null, permissions: [], scopeLevel: null };

// Lista explícita de campos persistidos.
const pickSessionData = (session: Partial<SessionData> | null | undefined): SessionData => ({
    token: session?.token ?? null,
    user: session?.user ?? null,
    permissions: session?.permissions ?? [],
    scopeLevel: session?.scopeLevel ?? null,
});

/**
 * Sesión del usuario autenticado — token, usuario, permisos y nivel de alcance.
 * Persiste en localStorage; `apiService` lee `token` y `usePermission` lee `permissions`.
 */
export const useSessionStore = create<SessionState>()(
    persist(
        (set) => ({
            ...EMPTY_SESSION,
            setSession: ({ token, user, permissions, scopeLevel }) => set({ token, user, permissions, scopeLevel }),
            // Refresca los datos del usuario tras editar su perfil.
            updateUser: (fields) => set((state) => (state.user ? { user: { ...state.user, ...fields } } : state)),
            clearSession: () => set(EMPTY_SESSION),
        }),
        {
            name: 'admin-session',
            version: 2,
            migrate: () => EMPTY_SESSION,
            partialize: (state) => pickSessionData(state),
        }
    )
);
