import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

/** Segmento del breadcrumb. Sin `path` se pinta como texto actual. */
export interface HeaderBreadcrumb {
    label: string;
    path?: string;
}

/** Entidad del árbol del tenant que muestra la página; el header arma con ella breadcrumbs y selector. */
export interface HeaderEntity {
    type: 'company' | 'sucursal' | 'space';
    publicId: string | null | undefined;
    tenantId: string | null | undefined;
    /** Último segmento propio de la página (ej. 'Pagos'), después de la entidad. */
    current?: string;
    /** Muestra el selector de sucursales; por defecto true en sucursal y espacio. */
    switcher?: boolean;
}

/** Breadcrumbs, opciones del selector y acceso resueltos desde el árbol para una entidad. */
export interface EntityNavigation {
    breadcrumbs: HeaderBreadcrumb[];
    sucursalOptions: { value: string; label: string }[];
    sucursalPublicId: string | null;
    canOpenCompany: boolean;
}

export interface HeaderSwitcherProps {
    value: string;
    options: EntityNavigation['sucursalOptions'];
    onChange: (publicId: string) => void;
}

/** Configuración visual del header global. */
export interface HeaderConfig {
    visible?: boolean;
    title?: string;
    /** Título de la pestaña del navegador. Sin valor usa "Admin BS". */
    documentTitle?: string;
    subtitle?: string;
    icon?: LucideIcon;
    breadcrumbs?: HeaderBreadcrumb[];
    /** Si se pasa, reemplaza a `breadcrumbs` con los resueltos desde el árbol del tenant. */
    entity?: HeaderEntity;
    /** Oculta la fila del título cuando la página tiene su propio hero. */
    showCard?: boolean;
    /** JSX libre para insertar controles personalizados en el encabezado. */
    extra?: ReactNode;
    showNotification?: boolean;
    onNotificationClick?: () => void;
}

export type PageTourSide = 'top' | 'right' | 'bottom' | 'left';

export interface PageTourStep {
    /** Valor del atributo `data-tour` del elemento a resaltar; sin `target` el paso se muestra centrado. */
    target?: string;
    title: string;
    description: string;
    side?: PageTourSide;
}

// Pasos del tour por `page_key` de cada página de un módulo.
export type PageTourMap = Record<string, PageTourStep[]>;

// Estado del tour de una página para el usuario logueado.
export interface PageTourStatus {
    pageKey: string;
    completed: boolean;
}

export interface HeaderTourState {
    /** `page_key` del tour de la página montada; el header muestra su botón mientras exista. */
    activeKey: string | null;
    /** Estado por `page_key` según el backend; sin entrada todavía no se consultó. */
    completed: Record<string, boolean>;
    /** `page_key` que el usuario pidió repetir desde el header. */
    replayKey: string | null;
}

