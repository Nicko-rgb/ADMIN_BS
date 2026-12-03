import type { CountryDisplay } from '../../../shared/interfaces/catalog.interface';
import type { DocumentType, ManagedRole } from '../../../shared/interfaces/user.interface';

export interface UserListItem {
    publicId: string;
    firstName: string | null;
    lastName: string | null;
    email: string | null;
    phone: string | null;
    documentType: DocumentType | null;
    documentNumber: string | null;
    role: ManagedRole | null;
    isTenant: boolean;
    isEnabled: boolean;
    country: (CountryDisplay & { id: number }) | null;
}

export interface ListUsersParams {
    page: number;
    limit: number;
    search?: string;
    countryId?: number;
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

export interface UserTree extends UserListItem {
    dateBirth: string | null;
    createdAt: string;
    createdBy: Pick<UserListItem, 'publicId' | 'firstName' | 'lastName' | 'email'> | null;
    companies: (UserAssignment & { sucursales: UserAssignment[] })[];
}
