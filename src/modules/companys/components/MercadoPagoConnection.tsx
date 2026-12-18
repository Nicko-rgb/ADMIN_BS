import { useState } from 'react';
import { Link2, ShieldCheck, Unplug, Wallet, X } from 'lucide-react';
import { Modal } from '../../../shared/components/Modal';
import { Button } from '../../../shared/components/Button';
import { FormActions } from '../../../shared/components';
import { formatDateTime } from '../../../shared/utils/formatDate';
import { handleApiError } from '../../../shared/utils/errorHandler';
import toast from '../../../shared/utils/toast';
import PaymentConfigService from '../service/paymentConfigService';
import type { MercadoPagoStatus } from '../interfaces/paymentConfig.interface';
import '../styles/MercadoPagoConnection.css';

interface MercadoPagoConnectionProps {
    sucursalPublicId: string;
    sucursalName: string;
    account: MercadoPagoStatus | null;
    isOpen: boolean;
    onClose: () => void;
    onChanged: () => void;
}

// Modal para conectar o desconectar la cuenta de Mercado Pago de una sucursal.
export const MercadoPagoConnection = ({
    sucursalPublicId,
    sucursalName,
    account,
    isOpen,
    onClose,
    onChanged,
}: MercadoPagoConnectionProps) => {
    const [isConnecting, setIsConnecting] = useState(false);
    const [isDisconnecting, setIsDisconnecting] = useState(false);
    const isBusy = isConnecting || isDisconnecting;

    const isConnected = account?.connected ?? false;
    const details = account?.account;

    const connect = async () => {
        setIsConnecting(true);
        try {
            window.location.assign(await PaymentConfigService.getMercadoPagoAuthorizationUrl(sucursalPublicId));
        } catch (err) {
            toast.error(handleApiError(err));
        } finally {
            setIsConnecting(false);
        }
    };

    const disconnect = async () => {
        setIsDisconnecting(true);
        try {
            toast.success(await PaymentConfigService.disconnectMercadoPago(sucursalPublicId));
            onChanged();
        } catch (err) {
            toast.error(handleApiError(err));
        } finally {
            setIsDisconnecting(false);
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            isLoading={isBusy}
            title="Conectar Mercado Pago"
            description={`Cuenta de Mercado Pago de ${sucursalName}`}
            icon={Wallet}
        >
            <div className="mp_connection">
                {isConnected && (
                    <div className="mp_notice connected">
                        <ShieldCheck size={20} />
                        <div>
                            <strong>Mercado Pago conectado{account?.environment === 'SANDBOX' && ' (pruebas)'}</strong>
                            <p>El dinero de las reservas irá directo a esta cuenta. Para usar otra, desconéctala primero.</p>
                        </div>
                    </div>
                )}

                {details && (
                    <dl className="mp_details">
                        <div>
                            <dt>Titular</dt>
                            <dd>{details.name ?? 'Se mostrará al volver a conectar'}</dd>
                        </div>
                        {details.email && (
                            <div>
                                <dt>Correo</dt>
                                <dd>{details.email}</dd>
                            </div>
                        )}
                        {details.id && (
                            <div>
                                <dt>ID de cuenta</dt>
                                <dd>{details.id}</dd>
                            </div>
                        )}
                        <div>
                            <dt>Conectada por</dt>
                            <dd>{details.connectedBy ?? '—'}</dd>
                        </div>
                        <div>
                            <dt>Fecha</dt>
                            <dd>{formatDateTime(details.connectedAt)}</dd>
                        </div>
                    </dl>
                )}

                {!isConnected && (
                    <div className="mp_steps">
                        <p>
                            Conecta la cuenta de Mercado Pago <strong>donde quieres recibir el dinero de las reservas</strong>.
                            Te llevaremos a Mercado Pago para iniciar sesión y autorizar a Booking Sport; después volverás aquí.
                        </p>
                        <p>
                            ¿No tienes cuenta? Créala gratis en esa misma pantalla. Te recomendamos <strong>Cuenta negocio</strong> (pide
                            RUC y ser representante legal), pero también puedes elegir <strong>Cuenta personal</strong> (solo pide DNI).
                        </p>
                        <p>La cuenta debe ser de Perú. No conectes la cuenta personal de un empleado: el dinero iría a esa persona.</p>
                    </div>
                )}

                <FormActions>
                    <Button text="Cerrar" icon={X} color="secondary" size="lg" onClick={onClose} disabled={isBusy} />
                    {isConnected && (
                        <Button
                            text="Desconectar"
                            icon={Unplug}
                            color="danger"
                            size="lg"
                            loading={isDisconnecting}
                            disabled={isConnecting}
                            onClick={() => { void disconnect(); }}
                        />
                    )}
                    {!isConnected && (
                        <Button
                            text="Conectar"
                            icon={Link2}
                            size="lg"
                            loading={isConnecting}
                            disabled={isDisconnecting}
                            onClick={() => { void connect(); }}
                        />
                    )}
                </FormActions>
            </div>
        </Modal>
    );
};

export default MercadoPagoConnection;
