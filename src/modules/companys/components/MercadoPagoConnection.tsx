import { useState } from 'react';
import { Link2, RefreshCw, ShieldCheck, TriangleAlert, Unplug, Wallet, X } from 'lucide-react';
import { Modal } from '../../../shared/components/Modal';
import { Button } from '../../../shared/components/Button';
import { EmptyScreen, FormActions, LoadingScreen } from '../../../shared/components';
import { formatDateTime } from '../../../shared/utils/formatDate';
import { handleApiError } from '../../../shared/utils/errorHandler';
import toast from '../../../shared/utils/toast';
import PaymentConfigService from '../service/paymentConfigService';
import type { MercadoPagoStatus, PaymentConfigStatus } from '../interfaces/paymentConfig.interface';
import '../styles/MercadoPagoConnection.css';

interface MercadoPagoConnectionProps {
    sucursalPublicId: string;
    sucursalName: string;
    account: MercadoPagoStatus | null;
    status: PaymentConfigStatus;
    error: string;
    isOpen: boolean;
    onClose: () => void;
    onRetry: () => void;
    onChanged: () => void;
}

// Modal para conectar, reconectar o desconectar la cuenta de Mercado Pago de una sucursal.
export const MercadoPagoConnection = ({
    sucursalPublicId,
    sucursalName,
    account,
    status,
    error,
    isOpen,
    onClose,
    onRetry,
    onChanged,
}: MercadoPagoConnectionProps) => {
    const [isConnecting, setIsConnecting] = useState(false);
    const [isDisconnecting, setIsDisconnecting] = useState(false);
    const isBusy = isConnecting || isDisconnecting;

    const isConnected = account?.connected ?? false;
    const needsReconnect = account?.needsReconnect ?? false;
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
            {status === 'loading' && <LoadingScreen message="Verificando cuenta..." size="sm" />}

            {status === 'error' && (
                <EmptyScreen
                    message={error || 'No se pudo verificar Mercado Pago'}
                    size="sm"
                    actionText="Reintentar"
                    onAction={onRetry}
                />
            )}

            {status === 'ready' && (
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

                    {needsReconnect && (
                        <div className="mp_notice reconnect">
                            <TriangleAlert size={20} />
                            <div>
                                <strong>Vuelve a conectar la cuenta</strong>
                                <p>Mercado Pago ya no autoriza los cobros de esta sucursal.</p>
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
                            <p>Te llevaremos a Mercado Pago para que inicies sesión y autorices a Booking Sport. Después volverás aquí.</p>
                            <p>Necesitas una cuenta de Mercado Pago de Perú. Si no tienes una, puedes crearla gratis.</p>
                        </div>
                    )}

                    <FormActions>
                        <Button text="Cerrar" icon={X} color="secondary" size="lg" onClick={onClose} disabled={isBusy} />
                        {(isConnected || needsReconnect) && (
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
                                text={needsReconnect ? 'Reconectar' : 'Conectar'}
                                icon={needsReconnect ? RefreshCw : Link2}
                                size="lg"
                                loading={isConnecting}
                                disabled={isDisconnecting}
                                onClick={() => { void connect(); }}
                            />
                        )}
                    </FormActions>
                </div>
            )}
        </Modal>
    );
};

export default MercadoPagoConnection;
