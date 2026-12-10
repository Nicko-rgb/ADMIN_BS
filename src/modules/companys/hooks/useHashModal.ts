import { useLocation, useNavigate } from 'react-router-dom';

/** Modal abierto según el hash de la URL (`#space-register`); abrir y cerrar solo cambian el hash. */
export const useHashModal = <T extends string>(modals: readonly T[]) => {
    const { pathname, search, hash } = useLocation();
    const navigate = useNavigate();

    const key = hash.slice(1) as T;
    const activeModal = modals.includes(key) ? key : null;

    const openModal = (modal: T) => navigate({ pathname, search, hash: modal }, { replace: true });
    const closeModal = () => navigate({ pathname, search }, { replace: true });

    return { activeModal, openModal, closeModal };
};
