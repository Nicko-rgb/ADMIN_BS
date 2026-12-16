/* eslint-disable react-refresh/only-export-components -- este archivo exporta un Fragment de <Route>, no un componente; es intencional (ver comentario abajo). */
import { lazy } from 'react';
import { Route } from 'react-router-dom';

const CompanysPage = lazy(() => import('./pages/CompanysPage'));
const Company = lazy(() => import('./pages/Company'));
const RegisterCompany = lazy(() => import('./pages/RegisterCompany'));
const Sucursal = lazy(() => import('./pages/Sucursal'));
const Space = lazy(() => import('./pages/Space'));
const PaymentConfig = lazy(() => import('./pages/PaymentConfig'));
const MercadoPagoCallback = lazy(() => import('./pages/MercadoPagoCallback'));
const Promociones = lazy(() => import('./pages/Promociones'));


/**
 * Rutas del modulo company
 * BASE: /companys/
 */
export const companyRoutes = (
    <>
        <Route path='companys' element={<CompanysPage />} />
        <Route path="company/:publicId" element={<Company />} />
        <Route path="/company/register" element={<RegisterCompany />} />
        <Route path='company/sucursal/:publicId' element={<Sucursal />} />
        <Route path='company/space/:spacePublicId' element={<Space />} />
        <Route path='company/payments/config' element={<PaymentConfig />} />
        <Route path='company/payments/mercadopago/callback' element={<MercadoPagoCallback />} />
        <Route path='company/sucursal/promotions' element={<Promociones />} />
    </>
);
