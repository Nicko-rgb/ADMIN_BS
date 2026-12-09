import type { PageTourMap } from '../../shared/interfaces/pageTour.interface';

// Pasos del tour de cada página del módulo, por page_key.
export const companyTours: PageTourMap = {
    page_company: [
        {
            title: 'Perfil de tu empresa',
            description: 'Desde acá administrás los datos de tu empresa, sus sucursales y tu plan. Te mostramos cada parte en unos pasos.',
        },
        {
            target: 'company-edit',
            title: 'Editar empresa',
            description: 'Actualizá el nombre, el documento, la dirección y los teléfonos de contacto.',
            side: 'bottom',
        },
        {
            target: 'company-menu',
            title: 'Más acciones',
            description: 'Configurá los métodos de pago de tus sucursales, sincronizá el pago de tu plan y gestioná los usuarios.',
            side: 'left',
        },
        {
            target: 'company-info',
            title: 'Información',
            description: 'Datos fiscales y de contacto registrados para la empresa.',
            side: 'right',
        },
        {
            target: 'company-branch-add',
            title: 'Crea tus sucursales',
            description: 'Cada sucursal es una sede con sus propios espacios deportivos, horarios y precios. Son las que aparecen en el portal de reservas.',
            side: 'bottom',
        },
        {
            target: 'company-branches',
            title: 'Tus sucursales',
            description: 'Entrá a "Administrar" para configurar la sucursal, cargar sus espacios y sus cuentas de pago.',
            side: 'top',
        },
        {
            target: 'company-plan',
            title: 'Tu plan',
            description: 'Mirá si tu suscripción está vigente y cuánto usaste de empresas, sucursales y usuarios.',
            side: 'left',
        },
        {
            target: 'company-tour',
            title: 'Volvé a ver esta guía',
            description: 'Cuando quieras repasar qué hace cada parte de la página, tocá este botón.',
            side: 'bottom',
        },
    ],
};
