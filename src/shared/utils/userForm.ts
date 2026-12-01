import { requiredErrors, type FormErrors } from './formErrors';
import { ROLE_SCOPE_LEVELS, isAssignableScope, isBranchScope } from './userConstants';
import type { CompanyContextData } from '../interfaces/session.interface';
import type {
    AssignmentOption, CreateManagedUserPayload, ManagedRole, ManagedUserAssignment, UpdateManagedUserPayload,
    UpdateOwnProfilePayload, UserDetail, UserFormMode, UserFormValues,
} from '../interfaces/user.interface';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_NAME_LENGTH = 2;
const MIN_PASSWORD_LENGTH = 8;
const EMPTY_ASSIGNMENT_MESSAGE = 'Asigná al menos una empresa o sucursal';

export type UserFormErrors = FormErrors<UserFormValues>;

export const isBranchRole = (role: ManagedRole): boolean => isBranchScope(ROLE_SCOPE_LEVELS[role]);

/**
 * ¿El formulario gestiona asignaciones? Hace falta el árbol del tenant: en `self` solo el dueño se
 * reasigna; en alta/edición, los roles con asignación (super_admin, administrador, empleado).
 */
export const showsAssignment = (role: ManagedRole, mode: UserFormMode, tree: CompanyContextData | null): boolean =>
    tree !== null && (mode === 'self' ? tree.isOwner : isAssignableScope(ROLE_SCOPE_LEVELS[role]));

// Empresas y sucursales a marcar — el dueño sobre sí mismo ve todo el tenant; el resto, solo su alcance.
export const assignmentOptions = (tree: CompanyContextData | null, mode: UserFormMode) => {
    const all = mode === 'self';
    const companies = tree?.companies ?? [];
    const toOption = ({ publicId, name }: AssignmentOption): AssignmentOption => ({ publicId, name });
    return {
        companies: companies.filter((company) => all || company.access).map(toOption),
        sucursales: companies.flatMap((company) => company.sucursales).filter((sucursal) => all || sucursal.access).map(toOption),
    };
};

// Asignaciones actuales del usuario autenticado — los nodos del árbol con acceso.
export const assignmentsFromTree = (tree: CompanyContextData | null): ManagedUserAssignment[] =>
    (tree?.companies ?? []).flatMap((company) => [
        ...(company.access ? [{ publicId: company.publicId, name: company.name, kind: 'company' as const }] : []),
        ...company.sucursales.filter((sucursal) => sucursal.access)
            .map((sucursal) => ({ publicId: sucursal.publicId, name: sucursal.name, kind: 'sucursal' as const })),
    ]);

// Reglas de un campo — mismas props que InputField, para volcarlas con spread en el componente.
export interface UserFieldRules {
    required: boolean;
    maxLength?: number;
    textOnly?: boolean;
    numberOnly?: boolean | 'integer';
}

export type UserFormFields = Partial<Record<keyof UserFormValues, UserFieldRules>>;

/**
 * Campos visibles del formulario y si son obligatorios, según rol y modo — alineado con
 * userManage.schema.ts del backend. Un campo ausente no se muestra ni se valida.
 */
export const getUserFormFields = (role: ManagedRole, mode: UserFormMode, values: UserFormValues): UserFormFields => {
    const panelAccess = ROLE_SCOPE_LEVELS[role] !== null;
    const numericDocument = values.document_type === 'IDENTITY_CARD';

    return {
        first_name: { required: true, textOnly: true, maxLength: 100 },
        last_name: { required: true, textOnly: true, maxLength: 100 },
        date_birth: { required: false },
        phone: { required: true, numberOnly: 'integer', maxLength: 20 },
        email: { required: panelAccess },
        ...(mode === 'register' ? { password: { required: panelAccess, maxLength: 100 } } : {}),
        country_id: { required: true },
        document_type: { required: panelAccess },
        document_number: { required: panelAccess, numberOnly: numericDocument && 'integer', maxLength: 50 },
        ...(mode === 'edit' ? { is_enabled: { required: false } } : {}),
        ...(mode !== 'self' && isBranchRole(role) ? { role: { required: true } } : {}),
    };
};

export const createEmptyUserForm = (role: ManagedRole): UserFormValues => ({
    first_name: '',
    last_name: '',
    date_birth: '',
    phone: '',
    email: '',
    password: '',
    country_id: 0,
    document_type: '',
    document_number: '',
    is_enabled: true,
    role,
    assignment_tab: isBranchRole(role) ? 'sucursal' : 'company',
    companies: [],
    sucursales: [],
});

export const userFormFromDetail = (role: ManagedRole, detail: UserDetail, assignments: ManagedUserAssignment[]): UserFormValues => ({
    first_name: detail.firstName ?? '',
    last_name: detail.lastName ?? '',
    date_birth: detail.dateBirth ?? '',
    phone: detail.phone ?? '',
    email: detail.email ?? '',
    password: '',
    country_id: detail.countryId ?? 0,
    document_type: detail.documentType ?? '',
    document_number: detail.documentNumber ?? '',
    is_enabled: detail.isEnabled,
    role,
    assignment_tab: isBranchRole(role) ? 'sucursal' : 'company',
    companies: assignments.filter((assignment) => assignment.kind === 'company').map((assignment) => assignment.publicId),
    sucursales: assignments.filter((assignment) => assignment.kind === 'sucursal').map((assignment) => assignment.publicId),
});

// Mensaje de error por campo — obligatorios, formato y, en el alta con asignación, al menos una entidad (define su tenant).
export const validateUserForm = (role: ManagedRole, mode: UserFormMode, values: UserFormValues, withAssignment = false): UserFormErrors => {
    const fields = getUserFormFields(role, mode, values);
    const required = (Object.keys(fields) as (keyof UserFormValues)[]).filter((field) => fields[field]?.required);
    const errors: UserFormErrors = requiredErrors(values, required);

    if (!errors.first_name && values.first_name.trim().length < MIN_NAME_LENGTH) errors.first_name = `Mínimo ${MIN_NAME_LENGTH} caracteres`;
    if (!errors.last_name && values.last_name.trim().length < MIN_NAME_LENGTH) errors.last_name = `Mínimo ${MIN_NAME_LENGTH} caracteres`;
    if (!errors.email && values.email.trim() && !EMAIL_PATTERN.test(values.email.trim())) errors.email = 'Correo inválido';
    if (fields.password && values.password && values.password.length < MIN_PASSWORD_LENGTH) errors.password = `Mínimo ${MIN_PASSWORD_LENGTH} caracteres`;
    if (withAssignment && mode === 'register' && values.companies.length + values.sucursales.length === 0) {
        errors.companies = EMPTY_ASSIGNMENT_MESSAGE;
        errors.sucursales = EMPTY_ASSIGNMENT_MESSAGE;
    }

    return errors;
};

export const toProfilePayload = (values: UserFormValues): Required<UpdateOwnProfilePayload> => ({
    first_name: values.first_name.trim(),
    last_name: values.last_name.trim(),
    date_birth: values.date_birth || null,
    phone: values.phone.trim(),
    email: values.email.trim(),
    country_id: values.country_id,
    document_type: values.document_type || null,
    document_number: values.document_number.trim() || null,
});

// Payload para POST (register) o PUT (edit) de /users/manage/:role — `role` es el rol actual en edición.
export function toUserPayload(role: ManagedRole, mode: 'register', values: UserFormValues, withAssignment?: boolean): CreateManagedUserPayload;
export function toUserPayload(role: ManagedRole, mode: 'edit', values: UserFormValues, withAssignment?: boolean): UpdateManagedUserPayload;
export function toUserPayload(role: ManagedRole, mode: 'register' | 'edit', values: UserFormValues, withAssignment = false): CreateManagedUserPayload | UpdateManagedUserPayload {
    const profile = toProfilePayload(values);
    const assignment = withAssignment ? { companies: values.companies, sucursales: values.sucursales } : {};

    if (mode === 'register') {
        return { ...profile, ...(values.password ? { password: values.password } : {}), ...assignment };
    }

    return {
        ...profile,
        is_enabled: values.is_enabled,
        ...(isBranchRole(role) && isBranchRole(values.role) && values.role !== role ? { role: values.role } : {}),
        ...assignment,
    };
}
