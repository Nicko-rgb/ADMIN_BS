import type { DocumentType, ManagedRole } from '../interfaces/user.interface';

// Etiqueta visible de cada rol base — para mostrar sin depender del catálogo del backend (useCatalogActive).
const ROLE_LABELS: Record<ManagedRole, string> = {
    system: 'Sistema',
    super_admin: 'Dueño',
    administrador: 'Administrador',
    empleado: 'Empleado',
    cliente: 'Cliente',
};

const isManagedRole = (key: string): key is ManagedRole => key in ROLE_LABELS;

// Etiqueta del rol: la propia de un rol base; la del backend para roles creados después (ej. Ventas).
export const resolveRoleLabel = (key: string, label?: string | null): string => (isManagedRole(key) ? ROLE_LABELS[key] : label ?? key);

export const DOCUMENT_TYPE_LABELS: Record<DocumentType, string> = {
    IDENTITY_CARD: 'DNI',
    PASSPORT: 'Pasaporte',
    LICENSE: 'Licencia',
    OTHER: 'Otro',
};

export const DOCUMENT_TYPE_OPTIONS = Object.entries(DOCUMENT_TYPE_LABELS).map(([value, label]) => ({ value, label }));
