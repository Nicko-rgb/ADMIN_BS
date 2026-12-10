import type { PageTourMap } from '../../shared/interfaces/header.interface';

// Pasos del tour de cada página del módulo, por page_key.
export const companyTours: PageTourMap = {
    page_company: [
        {
            title: 'Perfil de tu empresa',
            description: 'Desde aquí administras los datos de tu empresa, sus sucursales y tu plan. Te mostramos cada parte en unos pasos.',
        },
        {
            target: 'company-edit',
            title: 'Editar empresa',
            description: 'Actualiza el nombre, el documento, la dirección y los teléfonos de contacto.',
            side: 'bottom',
        },
        {
            target: 'company-menu',
            title: 'Más acciones',
            description: 'Configura los métodos de pago de tus sucursales, sincroniza el pago de tu plan y gestiona los usuarios.',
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
            target: 'company-branch-card',
            title: 'Tus sucursales',
            description: 'Cada card muestra la dirección y el estado de la sucursal. Entra a "Administrar" para configurarla, cargar sus espacios y sus cuentas de pago.',
            side: 'right',
        },
        {
            target: 'company-plan',
            title: 'Tu plan',
            description: 'Mira si tu suscripción está vigente y cuánto usaste de empresas, sucursales y usuarios.',
            side: 'left',
        },
    ],
};


export const sucursalTours: PageTourMap = {
    page_sucursal: [
        {
            title: 'Tu sucursal',
            description: 'Esta es la sede que tus clientes ven en el portal de reservas. Te mostramos dónde administrar cada parte.',
        },
        {
            target: 'sucursal-menu',
            title: 'Acciones de la sucursal',
            description: 'Cambia la imagen de portada, vuelve a tu empresa, configura las cuentas de pago y crea promociones.',
            side: 'left',
        },
        {
            target: 'sucursal-status',
            title: 'Estado de la sucursal',
            description: 'Activa recibe reservas; en mantenimiento o inactiva deja de recibirlas.',
            side: 'bottom',
        },
        {
            target: 'sucursal-edit',
            title: 'Editar sucursal',
            description: 'Actualiza el nombre, la descripción, la dirección, la ubicación en el mapa y los teléfonos.',
            side: 'bottom',
        },
        {
            target: 'sucursal-config-edit',
            title: 'Configuración',
            description: 'Define el horario de apertura y cierre, el precio desde, las características y las redes sociales.',
            side: 'left',
        },
        {
            target: 'sucursal-schedule',
            title: 'Horario',
            description: 'Apertura y cierre de la sucursal. Los horarios de cada espacio se cargan dentro de este rango.',
            side: 'left',
        },
        {
            target: 'sucursal-price',
            title: 'Precio desde',
            description: 'El precio más bajo que se muestra en el portal para atraer a tus clientes.',
            side: 'left',
        },
        {
            target: 'sucursal-socials',
            title: 'Redes sociales',
            description: 'Enlaces a tus redes y a WhatsApp que se muestran en el portal de reservas.',
            side: 'left',
        },
        {
            target: 'sucursal-space-add',
            title: 'Nuevo espacio',
            description: 'Crea las canchas o recursos que se pueden reservar en esta sucursal.',
            side: 'bottom',
        },
        {
            target: 'sucursal-space-card',
            title: 'Tus espacios deportivos',
            description: 'Cada card muestra los datos del espacio. Entra a "Administrar" para cargar sus horarios, precios y fotos.',
            side: 'right',
        },
    ],
};

export const spaceTours: PageTourMap = {
    page_space: [
        {
            title: 'Tu espacio deportivo',
            description: 'Aquí administras la cancha o recurso que tus clientes reservan: sus datos, sus horarios, sus precios y su galería.',
        },
        {
            target: 'space-status',
            title: 'Estado del espacio',
            description: 'Activo recibe reservas; en mantenimiento o inactivo deja de recibirlas.',
            side: 'bottom',
        },
        {
            target: 'space-edit',
            title: 'Editar espacio',
            description: 'Actualiza el nombre, el deporte, la categoría, la superficie, la capacidad y la duración de las reservas.',
            side: 'bottom',
        },
        {
            target: 'space-menu',
            title: 'Más acciones',
            description: 'Añade fotos o videos, configura los horarios o vuelve a la sucursal.',
            side: 'left',
        },
        {
            target: 'space-tabs',
            title: 'Horarios, precios y galería',
            description: 'En "Horarios y precios" ves los bloques de cada día con su precio; en "Galería", las fotos y videos del espacio.',
            side: 'bottom',
        },
        {
            target: 'space-hours-config',
            title: 'Configura los horarios',
            description: 'Carga los bloques de cada día y su precio, dentro del horario de apertura y cierre de la sucursal.',
            side: 'left',
        },
    ],
};
