import type { CountryDisplay } from '../../../shared/interfaces/catalog.interface';
import type { CompanyContextData, ContextCompany, ContextSucursal, ContextSpace } from '../../../shared/interfaces/session.interface';
import type { DocumentType, ManagedRole } from '../../../shared/interfaces/user.interface';

export type CompanyEnabled = 'A' | 'I' | 'P';

// Dueño en el listado (toCompanyListDto) — solo nombre y email, sin publicId ni persona.
export interface CompanyListOwner {
    firstName: string | null;
    lastName: string | null;
    email: string | null;
}

// Plan en el listado (toCompanyListDto) — { name, code, status }, sin publicId.
export interface CompanyPlan {
    name: string;
    code: string;
    status: string;
}

// Listado de empresas (toCompanyListDto) — sin `website` (el backend no lo envía acá).
export interface CompanyAdmin {
    publicId: string;
    tenantId: string;
    name: string;
    document: string;
    phoneCell: string;
    country: CountryDisplay | null;
    isEnabled: CompanyEnabled | null;
    owner: CompanyListOwner | null;
    plan: CompanyPlan | null;
    createdAt: string;
}

// Usuario asignado a la empresa o a alguna de sus sucursales — todos los roles llegan acá,
// el dueño (super_admin) se extrae en el front filtrando por role.
export interface CompanyUser {
    publicId: string;
    firstName: string | null;
    lastName: string | null;
    email: string | null;
    phone: string | null;
    role: ManagedRole;
    documentType: DocumentType | null;
    documentNumber: string | null;
    dateBirth: string | null;
    country: { id: number; name: string; flagUrl: string; phoneCode: string } | null;
    assignments: CompanyUserAssignment[];
}

// Asignación del usuario dentro de la empresa: la empresa misma o una de sus sucursales.
export interface CompanyUserAssignment {
    publicId: string;
    name: string | null;
    entity: 'company' | 'sucursal';
}

// Ubigeo en el detalle — ids de catálogo para precargar el form + string formateado.
export interface CompanyUbigeo {
    id: number;
    district: string;
    province: string | null;
    provinceId: number | null;
    department: string | null;
    departmentId: number | null;
    formatted: string;
}

// Sucursal en la grilla del detalle.
export interface CompanySubsidiary {
    publicId: string;
    name: string;
    address: string;
    // País de la sucursal — lo usa Configuración de pagos para pedir el catálogo de ese país.
    countryId: number | null;
    ubigeo: string | null;
    status: 'ACTIVE' | 'INACTIVE' | 'MAINTENANCE' | null;
}

// Detalle de una empresa — `owner` ya no existe como campo separado;
// el frontend lo extrae de `users` filtrando role === 'super_admin'.
export interface CompanyDetail {
    publicId: string;
    tenantId: string;
    name: string;
    document: string;
    address: string;
    phoneCell: string;
    phone: string | null;
    isEnabled: CompanyEnabled | null;
    country: { id: number; name: string; flagUrl: string; phoneCode: string } | null;
    ubigeo: CompanyUbigeo | null;
    createdAt: string;
}

/**
 * Árbol público empresa → sucursales → espacios
 * (`GET /companys/public/branches/:publicId/tree`).
 *
 * El endpoint devuelve exactamente el mismo contrato que el contexto del login,
 * así que el service puede devolver `res.data.data` tal cual, sin mapear
 * propiedad por propiedad. Los alias existen solo para el vocabulario del
 * calendario.
 */
export type CompanyTreeSpace = ContextSpace;
export type CompanyTreeBranch = ContextSucursal;
export type CompanyTreeCompany = ContextCompany;
export type CompanyBranchTree = CompanyContextData;

// Payload de autoedición de la propia empresa — todo opcional, incluye `document` (RUC) por si
// se cargó mal al registrar; el backend revalida que no choque con el de otra empresa.
export interface UpdateCompanyPayload {
    name?: string;
    document?: string;
    country_id?: number;
    ubigeo_id?: number;
    address?: string;
    phone_cell?: string;
    phone?: string | null;
}
