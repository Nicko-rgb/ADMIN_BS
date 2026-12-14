import { useEffect, useState } from 'react';

/** Clave de localStorage. Formato simple ("true"/"false") para que el script
 *  inline de index.html pueda leerlo antes del primer pintado. */
const THEME_STORAGE_KEY = 'admin-theme';

/** Doble requestAnimationFrame: el primero espera al layout, el segundo al pintado. */
const afterPaint = (callback: () => void): void => {
    requestAnimationFrame(() => requestAnimationFrame(callback));
};

/** Contador de swaps — si se cambia el tema dos veces seguido, solo el último
 *  swap libera el bloqueo (el rAF del anterior no debe destrabar a medio cambio). */
let swapId = 0;

const readPersistedTheme = (): boolean => {
    try {
        return localStorage.getItem(THEME_STORAGE_KEY) === 'true';
    } catch {
        return false; // localStorage bloqueado (modo privado) — tema claro por defecto
    }
};

const persistTheme = (isDark: boolean): void => {
    try {
        localStorage.setItem(THEME_STORAGE_KEY, String(isDark));
    } catch {
        // Sin persistencia disponible — el tema igual funciona en esta sesión
    }
};

/**
 * Aplica el tema al DOM sin animar el color de cada elemento: congela las
 * transiciones con `theme-switching` (ver global.css), cambia `data-theme`
 * y libera el bloqueo después del primer pintado.
 */
const applyTheme = (isDark: boolean): void => {
    const root = document.documentElement;
    const id = ++swapId;

    root.classList.add('theme-switching');
    root.setAttribute('data-theme', isDark ? 'dark' : 'light');

    afterPaint(() => {
        if (id === swapId) root.classList.remove('theme-switching');
    });
};

// Tema claro/oscuro persistido en localStorage y aplicado como data-theme en <html>.
export const useTheme = () => {
    const [isDark, setIsDark] = useState<boolean>(readPersistedTheme);

    useEffect(() => {
        applyTheme(isDark);
    }, [isDark]);

    const toggleTheme = () => {
        setIsDark((prev) => {
            const next = !prev;
            persistTheme(next);
            return next;
        });
    };

    return { isDark, toggleTheme };
};
