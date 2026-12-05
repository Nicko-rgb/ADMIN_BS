/* eslint-disable react-refresh/only-export-components -- exporta rutas para montarlas desde App.tsx. */
import { lazy } from 'react';
import { Route } from 'react-router-dom';

const SubscriptionsPage = lazy(() => import('./pages/SubscriptionsPage'));
const Invoices = lazy(() => import('./pages/Invoices'));
const Usage = lazy(() => import('./pages/Usage'));

export const saasRoutes = (
    <>
        <Route path="suscriptions" element={<SubscriptionsPage />} />
        <Route path="invoices" element={<Invoices />} />
        <Route path="usage" element={<Usage />} />
    </>
);
