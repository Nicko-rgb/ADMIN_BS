
import './shared/styles/colors.css';
import './shared/styles/global.css';
import './shared/styles/animations.css';
import './shared/styles/Button.css'

import { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import AuthRoutes from './modules/auth/index.routes';
import { companyRoutes } from './modules/companys/index.routes';
import { systemRoutes } from './modules/system/index.routes';
import { saasRoutes } from './modules/saas/index.routes';
import { usersRoutes } from './modules/users/index.routes';
import { bookingsRoutes } from './modules/bookings/index.routes';
import AppLayout from './shared/components/AppLayout';
import ProtectedRoute from './shared/components/ProtectedRoute';
import NotFoundPage from './shared/pages/NotFoundPage';

import PagePrueba from './shared/pages/Prueba';
import ContextPrueba from './shared/pages/ContextPrueba';
import { LoadingScreen } from './shared/components';

const SupportPage = lazy(() => import('./shared/pages/SupportPage'));

// Router raíz: monta el router de cada módulo bajo su propio <Routes> anidado.
function App() {
    return (
        <Router>
            <Suspense fallback={<div className='route_loading'><LoadingScreen message='Cargando módulo...' /></div>}>
                <Routes>
                    <Route path="/" element={<Navigate to="/auth/login" replace />} />

                    {/* Ruta aqui de todos los modulos */}
                    <Route path="auth/*" element={<AuthRoutes />} />
                    <Route path="soporte" element={<SupportPage />} />

                    {/* Área autenticada: sin sesión, ProtectedRoute manda a login */}
                    <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>{usersRoutes}</Route>
                    <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>{companyRoutes}</Route>
                    <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>{systemRoutes}</Route>
                    <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>{saasRoutes}</Route>
                    <Route path="bookings" element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>{bookingsRoutes}</Route>

                    <Route path='prueba' element={<PagePrueba />} />
                    <Route path='context-app' element={<ContextPrueba />}  />
                    <Route path="*" element={<NotFoundPage />} />
                </Routes>
            </Suspense>

            <Toaster
                position="top-right"
                reverseOrder={true}
                toastOptions={{
                    duration: 2000,
                    style: { background: '#363636', color: '#fff', fontSize: 12 },
                    success: { duration: 3000 },
                    error: { duration: 5000 },
                }}
            />
        </Router>
    );
}

export default App;
