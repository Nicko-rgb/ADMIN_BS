import { Building2, CalendarX, CreditCard, Store, Trash2, TriangleAlert, Users, X, Archive } from 'lucide-react';
import { Modal, Button, LoadingScreen, FormActions, InputField } from '../../../shared/components';
import type { useDeleteCompany } from '../hooks/useDeleteCompany';
import '../styles/CompanyDeleteModal.css';

type CompanyDeleteModalProps = ReturnType<typeof useDeleteCompany>;

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

/** Confirmación de eliminar empresa: muestra lo que se elimina y pide escribir su nombre. */
export const CompanyDeleteModal = ({
    isOpen, preview, confirmation, isConfirmed, isDeleting, close, handleConfirmationChange, confirm,
}: CompanyDeleteModalProps) => (
    <Modal isOpen={isOpen} onClose={close} title="Eliminar empresa" icon={Trash2} size="sm" isLoading={isDeleting}>
        {!preview ? (
            <LoadingScreen message="Revisando lo que se elimina..." size="sm" />
        ) : (
            <div className="company_delete_modal">
                <p className="warning">
                    <TriangleAlert size={18} />
                    <span>Esta acción no se puede deshacer: lo eliminado no se puede recuperar.</span>
                </p>

                <ul className="impact_list">
                    <li>
                        <Building2 size={16} />
                        <span>
                            {preview.isTenant
                                ? <>Se elimina <strong>{preview.companyName}</strong> y todo su grupo.</>
                                : <>Se elimina <strong>{preview.companyName}</strong>.</>}
                        </span>
                    </li>
                    {preview.companies.length > 0 && (
                        <li>
                            <Building2 size={16} />
                            <span>{plural(preview.companies.length, 'empresa hermana', 'empresas hermanas')}: {preview.companies.join(', ')}.</span>
                        </li>
                    )}
                    {preview.branches.length > 0 && (
                        <li>
                            <Store size={16} />
                            <span>{plural(preview.branches.length, 'sucursal', 'sucursales')}: {preview.branches.join(', ')}.</span>
                        </li>
                    )}
                    <li>
                        <Users size={16} />
                        <span>
                            {preview.isTenant
                                ? `${plural(preview.users, 'usuario', 'usuarios')} del equipo, incluido el dueño: nadie podrá volver a ingresar.`
                                : `${plural(preview.users, 'usuario pierde', 'usuarios pierden')} el acceso a esta empresa.`}
                        </span>
                    </li>
                    <li>
                        <CreditCard size={16} />
                        <span>
                            {preview.isTenant
                                ? (preview.planName
                                    ? <>La suscripción al plan <strong>{preview.planName}</strong> se cancela en Mercado Pago: no habrá más cobros.</>
                                    : 'El grupo no tiene una suscripción activa.')
                                : 'La suscripción y las demás empresas del grupo siguen activas.'}
                        </span>
                    </li>
                    <li>
                        <Archive size={16} />
                        <span>Las facturas, reservas y pagos se conservan como historial. Le avisaremos al dueño por correo.</span>
                    </li>
                </ul>

                {preview.activeBookings > 0 ? (
                    <p className="blocked">
                        <CalendarX size={18} />
                        <span>
                            No puedes eliminarla: tiene {plural(preview.activeBookings, 'reserva pendiente o confirmada', 'reservas pendientes o confirmadas')}.
                            Cancélalas o espera a que terminen.
                        </span>
                    </p>
                ) : (
                    <InputField
                        label={`Escribe "${preview.companyName}" para confirmar`}
                        name="confirmation"
                        value={confirmation}
                        onChange={handleConfirmationChange}
                        placeholder={preview.companyName}
                        autoComplete="off"
                        disabled={isDeleting}
                    />
                )}
            </div>
        )}

        <FormActions>
            <Button text="Cancelar" icon={X} size="lg" color="secondary" type="button" onClick={close} disabled={isDeleting} />
            <Button text="Eliminar" icon={Trash2} size="lg" color="danger" type="button" onClick={confirm} disabled={!isConfirmed} loading={isDeleting} />
        </FormActions>
    </Modal>
);

export default CompanyDeleteModal;
