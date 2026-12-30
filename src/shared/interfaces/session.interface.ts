// Usuario autenticado tal como lo devuelve el login — forma mínima que necesita el front.
// `publicId` es el UUID público (nunca la PK numérica interna — el backend no la expone).
export interface SessionUser {
    publicId: string;
    firstName: string | null;
    lastName: string | null;
    email: string | null;
    role: string;
    /** Tenant del usuario — null en system. */
    tenantId: string | null;
}

export interface ContextCurrency {
    code: string;
    name: string;
    symbol: string;
}

export interface ContextSpace {
    publicId: string;
    name: string;
    /** Alcance heredado de la sucursal; no sustituye los permisos de acciones. */
    access: boolean;
}

export interface ContextSucursal {
    publicId: string;
    name: string;
    access: boolean;
    countryId: number;
    address: string;
    status: 'ACTIVE' | 'INACTIVE' | 'MAINTENANCE' | null;
    openTime: string | null;
    /** 'HH:mm' — '24:00' representa fin del día. */
    closeTime: string | null;
    /** Porcentaje mínimo del primer adelanto; null = sin mínimo. */
    minDepositPercent: number | null;
    /** Moneda del país de la sucursal; el backend no envía el objeto país. */
    currency: ContextCurrency | null;
    spaces: ContextSpace[];
}

export interface ContextCompany {
    isPrimary: boolean;
    publicId: string;
    name: string;
    countryId: number;
    access: boolean;
    sucursales: ContextSucursal[];
}

export interface CompanyContextData {
    tenantId: string;
    /** El usuario es el dueño del tenant — puede reasignarse a cualquier entidad del árbol. */
    isOwner: boolean;
    companies: ContextCompany[];
    loadedAt: string;
}

export interface TenantTreeEntry {
    tree: CompanyContextData | null;
    error: string;
}

export interface SessionData {
    token: string | null;
    user: SessionUser | null;
    permissions: string[];
    /** Alcance del rol (1=system … 4=empleado, null=cliente) — pista de UI, la seguridad la decide el backend. */
    scopeLevel: number | null;
}

export interface SessionInput extends SessionData {
    token: string;
    user: SessionUser;
}

export interface SessionState extends SessionData {
    setSession: (session: SessionInput) => void;
    updateUser: (fields: Partial<SessionUser>) => void;
    clearSession: () => void;
}
