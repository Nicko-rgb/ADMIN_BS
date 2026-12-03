import type { FormEvent } from 'react';
import { Send, ShieldAlert, ShieldUser } from 'lucide-react';
import { Button, FormActions, Modal } from '../../../shared/components';
import PersonFormFields from '../../../shared/components/PersonFormFields';
import { ROLE_LABELS } from '../../../shared/utils/userConstants';
import type { ManagedRole } from '../../../shared/interfaces/user.interface';
import type { PersonForm, PersonFormErrors } from '../../../shared/interfaces/personForm.interface';
import '../styles/SystemUserModal.css';

interface SystemUserModalProps {
    mode: 'register' | 'edit';
    /** Rol del usuario en edición. */
    role: ManagedRole | null;
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (e: FormEvent<HTMLFormElement>) => void;
    isSaving: boolean;
    form: PersonForm;
    setField: <K extends keyof PersonForm>(name: K, value: PersonForm[K]) => void;
    errors: PersonFormErrors;
    countryOptions: { value: number; label: string }[];
    phoneCode?: string;
}

export const SystemUserModal = ({ mode, role, isOpen, onClose, onSubmit, isSaving, ...fields }: SystemUserModalProps) => {
    const isEdit = mode === 'edit';
    const roleLabel = role ? ROLE_LABELS[role] ?? role : '—';

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            isLoading={isSaving}
            title={isEdit ? 'Editar usuario' : 'Nuevo usuario del sistema'}
            description={isEdit ? `Datos personales y de contacto. Rol: ${roleLabel}.` : 'Exclusivo para crear usuarios con rol Sistema.'}
            icon={ShieldUser}
        >
            <form className="system_user_form" onSubmit={onSubmit} noValidate>
                {(!isEdit || role === 'system') && (
                    <div className="system_user_notice">
                        <ShieldAlert size={20} aria-hidden="true" />
                        <p>Este usuario {isEdit ? 'tiene' : 'tendrá'} <strong>acceso total</strong> a la plataforma. No pertenece a ninguna empresa.</p>
                    </div>
                )}

                <PersonFormFields {...fields} withPassword={!isEdit} />

                <FormActions>
                    <Button text="Cancelar" color="secondary" onClick={onClose} disabled={isSaving} />
                    <Button text={isEdit ? 'Guardar cambios' : 'Crear usuario system'} type="submit" loading={isSaving} icon={Send} />
                </FormActions>
            </form>
        </Modal>
    );
};

export default SystemUserModal;
