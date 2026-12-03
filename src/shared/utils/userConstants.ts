import type { DocumentType, ManagedRole } from '../interfaces/user.interface';

// Etiqueta visible de cada rol — para mostrar sin depender del catálogo del backend (useCatalogActive).
export const ROLE_LABELS: Record<ManagedRole, string> = {
    system: 'Sistema',
    super_admin: 'Dueño',
    administrador: 'Administrador',
    empleado: 'Empleado',
    cliente: 'Cliente',
};

export const DOCUMENT_TYPE_LABELS: Record<DocumentType, string> = {
    IDENTITY_CARD: 'DNI',
    PASSPORT: 'Pasaporte',
    LICENSE: 'Licencia',
    OTHER: 'Otro',
};

export const DOCUMENT_TYPE_OPTIONS = Object.entries(DOCUMENT_TYPE_LABELS).map(([value, label]) => ({ value, label }));
