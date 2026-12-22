import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useSessionStore } from '../store/sessionStore';

interface GuestRouteProps {
    children: ReactNode;
}

// Envuelve rutas solo para visitantes — con sesión activa, manda a home.
export const GuestRoute = ({ children }: GuestRouteProps) => {
    const token = useSessionStore((state) => state.token);
    return token ? <Navigate to="/home" replace /> : <>{children}</>;
};

export default GuestRoute;
