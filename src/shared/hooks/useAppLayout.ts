import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSessionStore } from '../store/sessionStore';
import { AuthService } from '../../modules/auth/service/authService';
import { getApiErrorStatus, handleApiError } from '../utils/errorHandler';
import toast from '../utils/toast';
import { useTheme } from './useTheme';

// Estado y handlers propios de AppLayout — logout, colapso del sidebar y tema.
export const useAppLayout = () => {
    const navigate = useNavigate();
    const clearSession = useSessionStore((state) => state.clearSession);
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const { isDark, toggleTheme } = useTheme();

    const logout = async () => {
        if (isLoggingOut) return;
        setIsLoggingOut(true);
        toast.loading('Cerrando sesión...');
        try {
            const { message } = await AuthService.logout();
            toast.success(message);
            clearSession();
            navigate('/auth/login');
        } catch (error) {
            if (getApiErrorStatus(error) === 401) {
                toast.success('Sesión cerrada');
                clearSession();
                navigate('/auth/login');
                return;
            }
            toast.error(`No se pudo cerrar la sesión: ${handleApiError(error)}`);
            setIsLoggingOut(false);
        }
    };

    const toggleSidebar = () => setIsCollapsed((prev) => !prev);

    return { logout, isLoggingOut, isCollapsed, toggleSidebar, isDark, toggleTheme };
};
