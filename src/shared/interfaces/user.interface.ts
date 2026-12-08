// Roles base del sistema — mismos que MANAGED_ROLES del backend (roleHierarchy.ts).
export type ManagedRole = 'system' | 'super_admin' | 'administrador' | 'empleado' | 'cliente';

export type DocumentType = 'IDENTITY_CARD' | 'PASSPORT' | 'LICENSE' | 'OTHER';

export interface UserDetail {
    publicId: string;
    firstName: string | null;
    lastName: string | null;
    email: string | null;
    role: string;
    roleLabel: string | null;
    isEnabled: boolean;
    phone: string | null;
    countryId: number | null;
    documentType: DocumentType | null;
    documentNumber: string | null;
    dateBirth: string | null;
}
