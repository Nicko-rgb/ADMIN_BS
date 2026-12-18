import { lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import GuestRoute from '../../shared/components/GuestRoute';

const LoginPage = lazy(() => import('./pages/LoginPage'));
const ResetPasswordPage = lazy(() => import('./pages/ResetPasswordPage'));

// Rutas propias del módulo auth — se monta en App.tsx dentro de su propio <Routes> anidado.
const AuthRoutes = () => (
    <Routes>
        <Route path="login" element={<GuestRoute><LoginPage /></GuestRoute>} />
        <Route path="reset-password" element={<ResetPasswordPage />} />
        <Route path="*" element={<Navigate to="/auth/login" replace />} />
    </Routes>
);

export default AuthRoutes;
