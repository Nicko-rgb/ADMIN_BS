import type { FormEvent } from 'react';
import { Building2, Send, ShieldAlert, ShieldUser, Store } from 'lucide-react';
import { Button, CheckboxField, FormActions, FormSection, LoadingScreen, Modal, SelectField } from '../../../shared/components';
import PersonFormFields from '../../../shared/components/PersonFormFields';
import type { PersonForm } from '../../../shared/interfaces/personForm.interface';
import type { AssignableEntity, UserForm, UserFormErrors } from '../interfaces/usersManage.interface';
import '../styles/UserFormModal.css';

interface UserFormModalProps {
    isEdit: boolean;
    isOpen: boolean;
    isLoading: boolean;
    isSaving: boolean;
    onClose: () => void;
    onSubmit: (e: FormEvent<HTMLFormElement>) => void;
    form: UserForm;
    setField: <K extends keyof PersonForm>(name: K, value: PersonForm[K]) => void;
    setRole: (roleId: number) => void;
    errors: UserFormErrors;
    countryOptions: { value: number; label: string }[];
    phoneCode?: string;
    roleOptions: { value: number; label: string }[];
    noRolesMessage: string;
    isPlatformUser: boolean;
    needsEntities: boolean;
    entities: AssignableEntity[];
    onToggleEntity: (publicId: string) => void;
}

export const UserFormModal = ({
    isEdit, isOpen, isLoading, isSaving, onClose, onSubmit, form, setField, setRole, errors, countryOptions, phoneCode,
    roleOptions, noRolesMessage, isPlatformUser, needsEntities, entities, onToggleEntity,
}: UserFormModalProps) => (
    <Modal
        isOpen={isOpen}
        onClose={onClose}
        isLoading={isSaving}
        title={isEdit ? 'Editar usuario' : 'Nuevo usuario'}
        description={isEdit ? 'Datos personales, contacto y asignaciones.' : 'Rol, datos personales y asignaciones del usuario.'}
        icon={ShieldUser}
    >
        {isLoading ? <LoadingScreen size="sm" message="Cargando..." /> : noRolesMessage ? (
            <div className="user_form">
                <div className="user_form_notice danger">
                    <ShieldAlert size={20} aria-hidden="true" />
                    <p>{noRolesMessage}</p>
                </div>
                <FormActions>
                    <Button text="Cerrar" color="secondary" onClick={onClose} />
                </FormActions>
            </div>
        ) : (
            <form className="user_form" onSubmit={onSubmit} noValidate>
                {!isEdit && (
                    <FormSection title="Rol" icon={ShieldUser}>
                        <SelectField
                            name="role_id"
                            label="Rol del usuario"
                            value={form.role_id || ''}
                            onChange={(e) => setRole(Number(e.target.value))}
                            options={roleOptions}
                            required
                            error={errors.role_id}
                        />
                    </FormSection>
                )}

                {isPlatformUser && (
                    <div className="user_form_notice">
                        <ShieldAlert size={20} aria-hidden="true" />
                        <p>Usuario de <strong>plataforma</strong>: no pertenece a ninguna empresa y su alcance cubre a todas. Solo podrá hacer lo que le permitan sus permisos.</p>
                    </div>
                )}

                <PersonFormFields
                    form={form}
                    setField={setField}
                    errors={errors}
                    countryOptions={countryOptions}
                    phoneCode={phoneCode}
                    withPassword={!isEdit}
                />

                {needsEntities && (
                    <FormSection title="Empresas y sucursales" icon={Building2}>
                        {entities.length === 0 ? (
                            <p className="user_form_hint">No hay empresas ni sucursales disponibles en tu alcance.</p>
                        ) : (
                            <div className="user_form_entities">
                                {entities.map((company) => (
                                    <div key={company.publicId} className="user_form_company">
                                        {company.selectable ? (
                                            <CheckboxField
                                                name={company.publicId}
                                                label={company.name}
                                                checked={form.entities.includes(company.publicId)}
                                                onChange={() => onToggleEntity(company.publicId)}
                                            />
                                        ) : (
                                            <span className="user_form_company_name"><Building2 size={15} aria-hidden="true" />{company.name}</span>
                                        )}
                                        {company.sucursales.length > 0 && (
                                            <ul>
                                                {company.sucursales.map((sucursal) => (
                                                    <li key={sucursal.publicId}>
                                                        <Store size={14} aria-hidden="true" />
                                                        <CheckboxField
                                                            name={sucursal.publicId}
                                                            label={sucursal.name}
                                                            checked={form.entities.includes(sucursal.publicId)}
                                                            onChange={() => onToggleEntity(sucursal.publicId)}
                                                        />
                                                    </li>
                                                ))}
                                            </ul>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                        {errors.entities && <span className="error_message">{errors.entities}</span>}
                    </FormSection>
                )}

                <FormActions>
                    <Button text="Cancelar" color="secondary" onClick={onClose} disabled={isSaving} />
                    <Button text={isEdit ? 'Guardar cambios' : 'Crear usuario'} type="submit" loading={isSaving} icon={Send} />
                </FormActions>
            </form>
        )}
    </Modal>
);

export default UserFormModal;
