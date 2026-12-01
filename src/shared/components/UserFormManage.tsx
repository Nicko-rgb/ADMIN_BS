import { Building2, IdCard, Store, UploadCloud, UserCog, UserPlus, X } from 'lucide-react';
import { Modal } from './Modal';
import { Button } from './Button';
import { InputField, SelectField, CheckboxField, ToggleField, FormSection, FormRow, FormActions } from './FormComponents';
import { LoadingScreen, NotFoundScreen } from './ScreenMessage';
import { Tabs, type TabItem } from './Tabs';
import { useUserForm } from '../hooks/useUserForm';
import { useUserFormFields } from '../hooks/useUserFormFields';
import { DOCUMENT_TYPE_OPTIONS } from '../utils/userConstants';
import type { UserFormErrors } from '../utils/userForm';
import type { CompanyContextData } from '../interfaces/session.interface';
import type { AssignmentTab, DocumentType, ManagedRole, UserFormManageProps, UserFormMode, UserFormValues } from '../interfaces/user.interface';
import '../styles/UserFormManage.css';

interface UserFormFieldsProps {
    role: ManagedRole;
    mode: UserFormMode;
    values: UserFormValues;
    onChange: <K extends keyof UserFormValues>(field: K, value: UserFormValues[K]) => void;
    errors?: UserFormErrors;
    tree?: CompanyContextData | null;
}

const ASSIGNMENT_TABS: TabItem[] = [
    { key: 'company', label: 'Asignar empresa', icon: Building2 },
    { key: 'sucursal', label: 'Asignar sucursal', icon: Store },
];

/**
 * Campos de un usuario (alta, edición o el propio perfil) según rol y modo; con el árbol del tenant
 * agrega la asignación a empresas y sucursales. Solo renderiza y emite cada cambio.
 */
export const UserFormFields = ({ role, mode, values, onChange, errors = {}, tree = null }: UserFormFieldsProps) => {
    const {
        fields, showRole, showAssignment, assignmentField: field, assignmentOptions: options,
        countryOptions, phoneCode, roleOptions, toggleAssignment,
    } = useUserFormFields({ role, mode, values, onChange, tree });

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
                            <Tabs tabs={ASSIGNMENT_TABS} activeKey={values.assignment_tab} onChange={(key) => onChange('assignment_tab', key as AssignmentTab)} />
                            <div className="input_group">
                                {options.length > 0 ? (
                                    <div className="user_form_manage_options">
                                        {options.map((option) => (
                                            <CheckboxField
                                                key={option.publicId}
                                                name={`${field}_${option.publicId}`}
                                                label={option.name}
                                                checked={values[field].includes(option.publicId)}
                                                onChange={() => toggleAssignment(field, option.publicId)}
                                            />
                                        ))}
                                    </div>
                                ) : (
                                    <span className="user_form_manage_empty">{field === 'companies' ? 'No hay empresas disponibles' : 'No hay sucursales disponibles'}</span>
                                )}
                                {errors[field] && <span className="error_message">{errors[field]}</span>}
                            </div>
                        </>
                    )}
                </FormSection>
            )}
        </>
    );
};

const TITLES: Record<UserFormMode, string> = {
    register: 'Nuevo usuario',
    edit: 'Editar usuario',
    self: 'Editar mis datos',
};

/**
 * Modal global de usuario: alta, edición de otro usuario o el propio perfil, con la asignación a
 * empresas y sucursales del árbol de `tenantId`. Se monta únicamente mientras está abierto.
 */
export const UserFormManage = (props: UserFormManageProps) => {
    const { values, formRole, tree, errors, isLoading, loadError, isSubmitting, setField, handleSubmit } = useUserForm(props);

    return (
        <Modal isOpen onClose={props.onClose} title={TITLES[props.mode]} icon={props.mode === 'register' ? UserPlus : UserCog} size="md">
            {isLoading ? (
                <LoadingScreen message="Cargando datos del usuario..." size="sm" />
            ) : loadError || !values ? (
                <NotFoundScreen message={loadError} />
            ) : (
                <form onSubmit={handleSubmit} noValidate>
                    <UserFormFields role={formRole} mode={props.mode} values={values} onChange={setField} errors={errors} tree={tree} />
                    <FormActions>
                        <Button text="Cancelar" icon={X} size="lg" color="secondary" type="button" onClick={props.onClose} />
                        <Button text={props.mode === 'register' ? 'Registrar usuario' : 'Guardar cambios'} icon={UploadCloud} size="lg" type="submit" loading={isSubmitting} />
                    </FormActions>
                </form>
            )}
        </Modal>
    );
};

export default UserFormManage;
