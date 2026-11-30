import { useEffect, useState } from 'react';
import { Building2, IdCard, Store, UserPlus } from 'lucide-react';
import { InputField, SelectField, CheckboxField, ToggleField, FormSection, FormRow, Tabs } from '../../../shared/components';
import { useCatalogActive } from '../../../shared/hooks/useCatalogActive';
import ContextService from '../../../shared/service/contextService';
import { handleApiError } from '../../../shared/utils/errorHandler';
import toast from '../../../shared/utils/toast';
import { DOCUMENT_TYPE_OPTIONS } from '../utils/userConstants';
import { getUserFormFields, isSucursalRole, managesAssignment, type UserFormErrors } from '../utils/userForm';
import type { AssignmentTab, DocumentType, ManagedRole, UserFormMode, UserFormValues } from '../interfaces/user.interface';
import type { TabItem } from '../../../shared/components';
import type { TenantData } from '../../../shared/interfaces/tenant.interface';
import '../styles/FormUserManage.css';

interface FormUserManageProps {
    // Rol con el que se trabaja — en edición, el rol actual del usuario.
    role: ManagedRole;
    mode: UserFormMode;
    values: UserFormValues;
    onChange: <K extends keyof UserFormValues>(field: K, value: UserFormValues[K]) => void;
    // Tenant del alta/edición — si llega y el formulario usa asignaciones, carga el árbol liviano (empresas → sucursales).
    tenant?: string;
    // Mensaje a mostrar bajo cada campo — lo arma validateUserForm en el hook que lo usa.
    errors?: UserFormErrors;
}

const ASSIGNMENT_TABS: TabItem[] = [
    { key: 'company', label: 'Asignar empresa', icon: Building2 },
    { key: 'sucursal', label: 'Asignar sucursal', icon: Store },
];

/**
 * Campos de alta/edición de un usuario según su rol y el modo (ver getUserFormFields) — solo
 * renderiza y emite cada cambio; el estado, la validación y el envío los maneja el hook del módulo
 * que lo usa (isUserFormValid, toUserPayload). Países y roles salen de useCatalogActive; las
 * empresas y sucursales, del árbol liviano del tenant (ContextService.getContextTenant) — la lista
 * propia manda. La asignación se elige con los tabs "Asignar empresa" / "Asignar sucursal" (ambos
 * con checkboxes) y es independiente del rol: solo se muestra si el contexto la gestiona.
 */
export const FormUserManage = ({ role, mode, values, onChange, tenant, errors = {} }: FormUserManageProps) => {
    const { countries, loadCountries, roles, loadRoles } = useCatalogActive();
    const fields = getUserFormFields(role, mode, values);
    const showRole = Boolean(fields.role);
    const showAssignment = managesAssignment(values);
    // Árbol liviano del tenant — solo se pide si el formulario realmente usa asignaciones.
    const [tenantTree, setTenantTree] = useState<TenantData | null>(null);

    useEffect(() => {
        loadCountries();
        if (showRole) loadRoles();
    }, [loadCountries, loadRoles, showRole]);

    useEffect(() => {
        if (!tenant || !showAssignment) return;
        let active = true;
        ContextService.getContextTenant(tenant)
            .then((data) => { if (active) setTenantTree(data); })
            .catch((err) => { if (active) toast.error(handleApiError(err)); });
        return () => { active = false; };
    }, [tenant, showAssignment]);

    const countryOptions = countries.map((country) => ({ value: country.id, label: country.country }));
    const phoneCode = countries.find((country) => country.id === values.country_id)?.phoneCode;
    const roleOptions = roles.filter((item) => isSucursalRole(item.key)).map((item) => ({ value: item.key, label: item.label }));
    const companyList = tenantTree?.companies ?? [];
    const sucursalList = companyList.flatMap((company) => company.branches);

    // Marca/desmarca un id sobre una de las listas de asignación (empresas o sucursales).
    const toggleId = (field: 'companies' | 'sucursales', publicId: string) => {
        const selected = values[field] ?? [];
        onChange(field, selected.includes(publicId) ? selected.filter((id) => id !== publicId) : [...selected, publicId]);
    };

    return (
        <>
            <FormSection title="Datos personales" icon={UserPlus}>
                <FormRow>
                    <InputField name="first_name" label="Nombres" value={values.first_name} onChange={(e) => onChange('first_name', e.target.value)} error={errors.first_name} {...fields.first_name} />
                    <InputField name="last_name" label="Apellidos" value={values.last_name} onChange={(e) => onChange('last_name', e.target.value)} error={errors.last_name} {...fields.last_name} />
                </FormRow>
                <FormRow>
                    <InputField name="date_birth" label="Fecha de nacimiento (opcional)" value={values.date_birth} onChange={(e) => onChange('date_birth', e.target.value)} error={errors.date_birth} />
                    <InputField name="phone" label="Teléfono celular" isPhone phoneCode={phoneCode} value={values.phone} onChange={(e) => onChange('phone', e.target.value)} error={errors.phone} {...fields.phone} />
                </FormRow>
            </FormSection>

            <FormSection title="Acceso y contacto" icon={IdCard}>
                <FormRow>
                    <InputField name="email" label="Correo" type="email" value={values.email} onChange={(e) => onChange('email', e.target.value)} error={errors.email} {...fields.email} />
                    {fields.password && (
                        <InputField name="password" label="Contraseña" type="password" autoComplete="new-password" value={values.password} onChange={(e) => onChange('password', e.target.value)} error={errors.password} {...fields.password} />
                    )}
                </FormRow>
                <FormRow>
                    <SelectField name="country_id" label="País" value={values.country_id || ''} onChange={(e) => onChange('country_id', Number(e.target.value))} options={countryOptions} required={fields.country_id?.required} error={errors.country_id} />
                    <SelectField name="document_type" label="Tipo de documento" value={values.document_type} onChange={(e) => onChange('document_type', e.target.value as DocumentType)} options={DOCUMENT_TYPE_OPTIONS} required={fields.document_type?.required} error={errors.document_type} />
                    <InputField name="document_number" label="Número de documento" value={values.document_number} onChange={(e) => onChange('document_number', e.target.value)} error={errors.document_number} {...fields.document_number} />
                </FormRow>
                {fields.is_enabled && (
                    <FormRow>
                        <ToggleField name="is_enabled" label="Habilitado" checked={values.is_enabled} onChange={(e) => onChange('is_enabled', e.target.checked)} />
                    </FormRow>
                )}
            </FormSection>

            {(showRole || showAssignment) && (
                <FormSection title="Asignación" icon={Store}>
                    {showRole && (
                        <FormRow>
                            <SelectField name="role" label="Rol" value={values.role} onChange={(e) => onChange('role', e.target.value as ManagedRole)} options={roleOptions} required error={errors.role} />
                        </FormRow>
                    )}
                    {showAssignment && (
                        <>
                            <Tabs
                                tabs={ASSIGNMENT_TABS}
                                activeKey={values.assignment_tab}
                                onChange={(key) => onChange('assignment_tab', key as AssignmentTab)}
                            />
                            {values.assignment_tab === 'company' ? (
                                <div className="input_group">
                                    {companyList.length > 0 ? (
                                        <div className="form_user_manage_options">
                                            {companyList.map((company) => (
                                                <CheckboxField
                                                    key={company.publicId}
                                                    name={`company_${company.publicId}`}
                                                    label={company.name}
                                                    checked={(values.companies ?? []).includes(company.publicId)}
                                                    onChange={() => toggleId('companies', company.publicId)}
                                                />
                                            ))}
                                        </div>
                                    ) : (
                                        <span className="form_user_manage_empty">No hay empresas disponibles</span>
                                    )}
                                    {errors.companies && <span className="error_message">{errors.companies}</span>}
                                </div>
                            ) : (
                                <div className="input_group">
                                    {sucursalList.length > 0 ? (
                                        <div className="form_user_manage_options">
                                            {sucursalList.map((sucursal) => (
                                                <CheckboxField
                                                    key={sucursal.publicId}
                                                    name={`sucursal_${sucursal.publicId}`}
                                                    label={sucursal.name}
                                                    checked={(values.sucursales ?? []).includes(sucursal.publicId)}
                                                    onChange={() => toggleId('sucursales', sucursal.publicId)}
                                                />
                                            ))}
                                        </div>
                                    ) : (
                                        <span className="form_user_manage_empty">No hay sucursales disponibles</span>
                                    )}
                                    {errors.sucursales && <span className="error_message">{errors.sucursales}</span>}
                                </div>
                            )}
                        </>
                    )}
                </FormSection>
            )}
        </>
    );
};

export default FormUserManage;
