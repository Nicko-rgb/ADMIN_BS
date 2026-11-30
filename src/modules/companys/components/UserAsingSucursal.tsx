import { UploadCloud, UserPlus, X } from 'lucide-react';
import { Modal } from '../../../shared/components/Modal';
import { Button } from '../../../shared/components/Button';
import { FormActions } from '../../../shared/components';
import FormUserManage from '../../users/components/FormUserManage';
import useUserAsingSucursal from '../hooks/useUserAsingSucursal';

interface UserAsingSucursalProps {
    tenant: string;
    onClose: () => void;
    onSaved: () => void;
}

/**
 * Modal de alta de un administrador/empleado — FormUserManage en modo alta, con el tenant de la
 * empresa para que el propio formulario cargue el árbol de empresas y sucursales (getContextTenant).
 * Se monta únicamente mientras está abierto (ver Company.tsx).
 */
export const UserAsingSucursal = ({ tenant, onClose, onSaved }: UserAsingSucursalProps) => {
    const { values, setField, errors, isSubmitting, handleSubmit } = useUserAsingSucursal({ onClose, onSaved });

    return (
        <Modal isOpen onClose={onClose} title="Nuevo usuario" icon={UserPlus}>
            <form onSubmit={handleSubmit} noValidate>
                <FormUserManage
                    role={values.role}
                    mode="register"
                    values={values}
                    onChange={setField}
                    errors={errors}
                    tenant={tenant}
                />

                <FormActions>
                    <Button text="Cancelar" icon={X} size="lg" color="secondary" type="button" onClick={onClose} />
                    <Button text="Registrar usuario" icon={UploadCloud} size="lg" type="submit" loading={isSubmitting} />
                </FormActions>
            </form>
        </Modal>
    );
};

export default UserAsingSucursal;
