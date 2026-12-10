import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

/**
 * Modal abierto según el hash de la URL (`#space-register`); abrir y cerrar solo cambian el hash.
 * `openModal`/`closeModal` no cambian al cambiar el hash, así un modal no se reinicia al cambiar de tab.
 */
export const useHashModal = <T extends string>(modals: readonly T[]) => {
    const { pathname, search, hash } = useLocation();
    const navigate = useNavigate();

    const key = hash.slice(1) as T;
    const activeModal = modals.includes(key) ? key : null;

    const openModal = useCallback((modal: T) => navigate({ pathname, search, hash: modal }, { replace: true }), [navigate, pathname, search]);
    const closeModal = useCallback(() => navigate({ pathname, search }, { replace: true }), [navigate, pathname, search]);

    return { activeModal, openModal, closeModal };
};
