import type { ReactNode } from 'react';
import type { CountryDisplay } from '../../../shared/interfaces/catalog.interface';
import type { LucideIcon } from 'lucide-react';

// Roles base gestionables desde la app — mismos que MANAGED_ROLES del backend (roleHierarchy.ts).
export type ManagedRole = 'system' | 'super_admin' | 'administrador' | 'empleado' | 'cliente';

// Roles asignados a sucursales — los únicos que cambian de rol entre sí y eligen sucursales.
export type SucursalRole = 'administrador' | 'empleado';
export type DocumentType = 'IDENTITY_CARD' | 'PASSPORT' | 'LICENSE' | 'OTHER';

// Usuario del catálogo global, con su persona ya resuelta. `role` es la key del rol.
export interface UserAdmin {
    publicId: string;
    name: string;
    email: string | null;
    phone: string | null;
    country: CountryDisplay | null;
    role: string;
    isEnabled: boolean;
    documentType: DocumentType | null;
    documentNumber: string | null;
}

// Detalle completo de un usuario — countryId crudo (para el value del select del form de edición).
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

// Empresa o sucursal a la que está asignado un usuario gestionado — solo public_id.
export interface ManagedUserAssignment {
    publicId: string;
    name: string;
}

export interface ManagedUserDetail extends UserDetail {
    assignments: ManagedUserAssignment[];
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

// Edición de un usuario gestionado — perfil + habilitado; administrador/empleado además pueden
// cambiar de rol entre sí, y el destino de la asignación son empresas o sucursales.
export interface UpdateManagedUserPayload extends UpdateOwnProfilePayload {
    is_enabled?: boolean;
    role?: SucursalRole;
    companies?: string[];
    sucursales?: string[];
}

export type UserFormMode = 'register' | 'edit';

// Destino de la asignación del usuario — empresas (una o más) o sucursales (una o más).
export type AssignmentTab = 'company' | 'sucursal';

// Estado de FormUserManage — valores tal cual los inputs. `companies` y `sucursales` en null cuando
// el contexto no gestiona asignación: los tabs no se muestran ni se envía el destino.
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
    companies: string[] | null;
    sucursales: string[] | null;
}

// Alta — asignación a empresas o sucursales de un tenant, por public_id.
export interface CreateManagedUserPayload extends UpdateOwnProfilePayload {
    first_name: string;
    last_name: string;
    phone: string;
    country_id: number;
    password?: string;
    companies?: string[];
    sucursales?: string[];
}

export interface HeaderSectionProps {
    title: string;
    subtitle: string;
    icon: LucideIcon;
    extra?: ReactNode;
    className?: string;
}