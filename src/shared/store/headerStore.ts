import { create } from 'zustand';
import { useLayoutEffect, useState } from 'react';
import ContextService from '../service/contextService';
import { handleApiError } from '../utils/errorHandler';
import toast from '../utils/toast';
import { useSessionStore } from './sessionStore';
import type { HeaderConfig, HeaderTourState } from '../interfaces/header.interface';

/** Nombre de la aplicación que se usa como título por defecto y como sufijo. */
export const APP_NAME = 'BS Plataforma';

/** Arma el título del documento: "Página - BS Plataforma" o solo "BS Plataforma". */
export const formatDocumentTitle = (title?: string): string => {
    const pageTitle = title?.trim();
    return pageTitle ? `${pageTitle} - ${APP_NAME}` : APP_NAME;
};

/** Sincroniza `document.title` con la página actual; al desmontar vuelve al nombre de la aplicación. */
export const useDocumentTitle = (title?: string): void => {
    useLayoutEffect(() => {
        document.title = formatDocumentTitle(title);
        return () => { document.title = APP_NAME; };
    }, [title]);
};

interface HeaderState {
    config: HeaderConfig;
    owner: symbol | null;
    tour: HeaderTourState;
    setHeader: (owner: symbol, config: HeaderConfig) => void;
    resetHeader: (owner: symbol) => void;
    setTourKey: (pageKey: string) => void;
    clearTourKey: (pageKey: string) => void;
    loadTour: (pageKey: string) => Promise<void>;
    finishTour: (pageKey: string, register: boolean) => Promise<void>;
    restartTour: (pageKey: string) => void;
}

const EMPTY_HEADER: HeaderConfig = { visible: true, showNotification: true, showCard: true };
const EMPTY_TOUR: HeaderTourState = { activeKey: null, completed: {}, replayKey: null };

const pendingTours = new Map<string, Promise<void>>();

/**
 * Header global: configuración de la página montada y tour de la página.
 * No se persiste; el tour se limpia al cambiar de sesión.
 */
export const useHeaderStore = create<HeaderState>((set, get) => ({
    config: EMPTY_HEADER,
    owner: null,
    tour: EMPTY_TOUR,

    setHeader: (owner, config) => set({ owner, config: { ...EMPTY_HEADER, ...config } }),
    resetHeader: (owner) => set((state) => (state.owner === owner ? { config: EMPTY_HEADER, owner: null } : state)),

    setTourKey: (pageKey) => set((state) => ({ tour: { ...state.tour, activeKey: pageKey } })),
    clearTourKey: (pageKey) => set((state) => (state.tour.activeKey === pageKey ? { tour: { ...state.tour, activeKey: null } } : state)),

    // Consulta cada `page_key` una sola vez por sesión.
    loadTour: (pageKey) => {
        if (pageKey in get().tour.completed) return Promise.resolve();
        const current = pendingTours.get(pageKey);
        if (current) return current;

        const request = ContextService.getPageTour(pageKey)
            .then(({ completed }) => set((state) => ({ tour: { ...state.tour, completed: { ...state.tour.completed, [pageKey]: completed } } })))
            .catch((err: unknown) => { toast.error(handleApiError(err)); })
            .finally(() => pendingTours.delete(pageKey));

        pendingTours.set(pageKey, request);
        return request;
    },

    // Cierra el tour; solo lo registra en el backend si `register` y todavía no estaba completado.
    finishTour: async (pageKey, register) => {
        const alreadyCompleted = get().tour.completed[pageKey] === true;
        set((state) => ({
            tour: {
                ...state.tour,
                replayKey: state.tour.replayKey === pageKey ? null : state.tour.replayKey,
                completed: register ? { ...state.tour.completed, [pageKey]: true } : state.tour.completed,
            },
        }));
        if (!register || alreadyCompleted) return;

        try {
            await ContextService.completePageTour(pageKey);
        } catch (err) {
            toast.error(handleApiError(err));
        }
    },

    restartTour: (pageKey) => set((state) => ({ tour: { ...state.tour, replayKey: pageKey } })),
}));

useSessionStore.subscribe((session, previous) => {
    if (session.token === previous.token) return;
    pendingTours.clear();
    useHeaderStore.setState({ tour: EMPTY_TOUR });
});

/** Configura el header de la página actual y lo limpia al desmontarla. */
export const usePageHeader = (config: HeaderConfig): void => {
    const [owner] = useState(() => Symbol('page-header'));
    const setHeader = useHeaderStore((state) => state.setHeader);
    const resetHeader = useHeaderStore((state) => state.resetHeader);

    useDocumentTitle(config.documentTitle);

    useLayoutEffect(() => {
        setHeader(owner, config);
    });

    useLayoutEffect(() => () => resetHeader(owner), [owner, resetHeader]);
};
