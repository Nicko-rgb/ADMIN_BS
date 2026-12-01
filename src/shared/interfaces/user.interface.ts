import type { CountryDisplay } from './catalog.interface';

// Roles base gestionables desde la app — mismos que MANAGED_ROLES del backend (roleHierarchy.ts).
export type ManagedRole = 'system' | 'super_admin' | 'administrador' | 'empleado' | 'cliente';

export type DocumentType = 'IDENTITY_CARD' | 'PASSPORT' | 'LICENSE' | 'OTHER';

// Usuario del catálogo global — `tenantId` al que pertenece (null en system y cliente), para cargar su árbol al editarlo.
export interface UserAdmin {
    publicId: string;
    tenantId: string | null;
    name: string;
    email: string | null;
    phone: string | null;
    country: CountryDisplay | null;
    role: string;
    isEnabled: boolean;
    documentType: DocumentType | null;
    documentNumber: string | null;
}

// Detalle completo de un usuario — countryId crudo (para el value del select del formulario).
export interface UserDetail {
    publicId: string;
    firstName: string | null;
    lastName: string | null;
    email: string | null;
    role: string;
    isEnabled: boolean;
    phone: string | null;
    countryId: number | null;
    documentType: DocumentType | null;
    documentNumber: string | null;
    dateBirth: string | null;
}

// Empresa o sucursal a la que está asignado un usuario — solo public_id.
export interface ManagedUserAssignment {
    publicId: string;
    name: string;
    kind: 'company' | 'sucursal';
}

export interface ManagedUserDetail extends UserDetail {
    assignments: ManagedUserAssignment[];
}

// Empresas y sucursales asignadas, por public_id — viajan siempre juntas.
export interface AssignmentPayload {
    companies: string[];
    sucursales: string[];
}

// Autoedición del propio perfil — claves iguales a las columnas del modelo. Nunca password, rol ni habilitado.
export interface UpdateOwnProfilePayload {
    first_name?: string;
    last_name?: string;
    email?: string;
    phone?: string | null;
    country_id?: number;
    document_type?: DocumentType | null;
    document_number?: string | null;
    date_birth?: string | null;
}

// Edición de un usuario gestionado — perfil + habilitado; administrador/empleado pueden cambiar de rol entre sí.
export interface UpdateManagedUserPayload extends UpdateOwnProfilePayload, Partial<AssignmentPayload> {
    is_enabled?: boolean;
    role?: ManagedRole;
}

// Alta de un usuario gestionado.
export interface CreateManagedUserPayload extends UpdateOwnProfilePayload, Partial<AssignmentPayload> {
    first_name: string;
    last_name: string;
    phone: string;
    country_id: number;
    password?: string;
}

// register/edit: gestión de otro usuario; self: el propio usuario autenticado.
export type UserFormMode = 'register' | 'edit' | 'self';

export type AssignmentTab = 'company' | 'sucursal';

// Estado del formulario de usuario — valores tal cual los inputs.
export interface UserFormValues {
    first_name: string;
    last_name: string;
    date_birth: string;
    phone: string;
    email: string;
    password: string;
    country_id: number;
    document_type: DocumentType | '';
    document_number: string;
    is_enabled: boolean;
    role: ManagedRole;
    assignment_tab: AssignmentTab;
    companies: string[];
    sucursales: string[];
}

// Usuario sobre el que abre el modal global — `tenantId` define el árbol de empresas y sucursales a asignar.
export interface UserFormTarget {
    mode: UserFormMode;
    role: ManagedRole;
    publicId?: string;
    tenantId?: string | null;
}

export interface UserFormManageProps extends UserFormTarget {
    onClose: () => void;
    onSaved: () => void;
}

// Empresa o sucursal que se puede marcar en la asignación.
export interface AssignmentOption {
    publicId: string;
    name: string;
}
