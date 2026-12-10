import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { create } from 'zustand';
import ContextService from '../service/contextService';
import { handleApiError } from '../utils/errorHandler';
import toast from '../utils/toast';
import { useSessionStore } from './sessionStore';
import type { ContextCompany, TenantTreeEntry } from '../interfaces/session.interface';

interface TenantState {
    trees: Record<string, TenantTreeEntry>;
    loadTree: (tenantId: string, force?: boolean) => Promise<void>;
}

const pending = new Map<string, Promise<void>>();
const EMPTY_COMPANIES: ContextCompany[] = [];

/**
 * Árbol empresa → sucursales → espacios por tenant, pedido una sola vez y compartido por todo el panel.
 * `loadTree(tenantId, true)` lo vuelve a pedir tras crear o editar una entidad del árbol.
 */
export const useTenantStore = create<TenantState>((set, get) => ({
    trees: {},
    loadTree: (tenantId, force = false) => {
        if (!force && get().trees[tenantId]) return Promise.resolve();
        const current = pending.get(tenantId);
        if (current) return current;

        const request = ContextService.getContextTenant(tenantId)
            .then((tree) => set((state) => ({ trees: { ...state.trees, [tenantId]: { tree, error: '' } } })))
            .catch((err: unknown) => {
                const error = handleApiError(err);
                set((state) => ({ trees: { ...state.trees, [tenantId]: { tree: state.trees[tenantId]?.tree ?? null, error } } }));
                toast.error(error);
            })
            .finally(() => pending.delete(tenantId));

        pending.set(tenantId, request);
        return request;
    },
}));

// Recarga los árboles ya pedidos, tras crear o editar una empresa, sucursal o espacio.
export const refreshTenantTrees = () => {
    const { trees, loadTree } = useTenantStore.getState();
    Object.keys(trees).forEach((tenantId) => loadTree(tenantId, true));
};

useSessionStore.subscribe((session, previous) => {
    if (session.token !== previous.token) useTenantStore.setState({ trees: {} });
});

// Árbol empresa → sucursales → espacios del tenant; lo pide una sola vez, sin tenant no hace request.
export const useTenantTree = (tenantId: string | null | undefined) => {
    const entry = useTenantStore((state) => (tenantId ? state.trees[tenantId] : undefined));
    const loadTree = useTenantStore((state) => state.loadTree);

    useEffect(() => {
        if (tenantId) loadTree(tenantId);
    }, [tenantId, loadTree]);

    return {
        tree: entry?.tree ?? null,
        companies: entry?.tree?.companies ?? EMPTY_COMPANIES,
        isLoading: Boolean(tenantId) && !entry,
        error: entry?.error ?? '',
    };
};

// Tenant de la página según `?tenant=`; si falta, agrega a la URL el de la sesión.
export const useTenantParam = (): string | undefined => {
    const [searchParams, setSearchParams] = useSearchParams();
    const sessionTenantId = useSessionStore((state) => state.user?.tenantId);
    const urlTenantId = searchParams.get('tenant');

    useEffect(() => {
        if (urlTenantId || !sessionTenantId) return;
        setSearchParams((params) => {
            params.set('tenant', sessionTenantId);
            return params;
        }, { replace: true });
    }, [urlTenantId, sessionTenantId, setSearchParams]);

    return urlTenantId || sessionTenantId || undefined;
};
