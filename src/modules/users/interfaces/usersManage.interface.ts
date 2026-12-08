import type { CountryDisplay } from '../../../shared/interfaces/catalog.interface';
import type { DocumentType } from '../../../shared/interfaces/user.interface';
import type { PersonForm, PersonFormErrors, PersonUpdatePayload } from '../../../shared/interfaces/personForm.interface';

export interface UserListItem {
    publicId: string;
    firstName: string | null;
    lastName: string | null;
    email: string | null;
    phone: string | null;
    documentType: DocumentType | null;
    documentNumber: string | null;
    role: string | null;
    roleLabel: string | null;
    roleScopeLevel: number | null;
    tenantId: string | null;
    isEnabled: boolean;
    /** El usuario autenticado puede gestionarlo por su rol y alcance. */
    canManage: boolean;
    /** Administrador o empleado que el usuario autenticado puede eliminar. */
    canDelete: boolean;
    country: (CountryDisplay & { id: number }) | null;
}

export interface ListUsersParams {
    page: number;
    limit: number;
    search?: string;
    countryId?: number;
    tenantId?: string;
}

export interface UserAssignment {
    publicId: string;
    name: string;
    address: string | null;
    countryId: number;
    ubigeo: string | null;
    assigned: boolean;
    assignedAt: string | null;
}

export interface UserDetail extends UserListItem {
    dateBirth: string | null;
    createdAt: string;
    createdBy: Pick<UserListItem, 'publicId' | 'firstName' | 'lastName' | 'email'> | null;
    companies: (UserAssignment & { sucursales: UserAssignment[] })[];
}

export interface CreatableRole {
    id: number;
    key: string;
    label: string;
    scopeLevel: number | null;
}

export interface AssignableEntity {
    publicId: string;
    name: string;
    /** false cuando la empresa solo agrupa sucursales asignables. */
    selectable: boolean;
    sucursales: { publicId: string; name: string }[];
}

export interface UserForm extends PersonForm {
    role_id: number;
    entities: string[];
}

export type UserFormErrors = PersonFormErrors & { role_id?: string; entities?: string };

export interface UserUpdatePayload extends PersonUpdatePayload {
    entities?: string[];
}

export interface UserCreatePayload extends UserUpdatePayload {
    password: string;
    role_id: number;
}
