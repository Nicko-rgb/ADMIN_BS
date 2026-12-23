import { useEffect } from 'react';

// Ejecuta la acción al presionar Escape mientras esté habilitado.
export const useEscapeKey = (onEscape: () => void, isEnabled: boolean) => {
    useEffect(() => {
        if (!isEnabled) return;
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape' && !event.defaultPrevented) onEscape();
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [onEscape, isEnabled]);
};

export default useEscapeKey;
