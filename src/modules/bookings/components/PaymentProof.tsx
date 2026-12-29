import { FileImage } from 'lucide-react';
import { Modal } from '../../../shared/components/Modal';
import { formatDateTime } from '../../../shared/utils/formatDate';
import { formatMoney } from '../../../shared/utils/formatNumber';
import { resolveImageUrl } from '../../../shared/utils/formatText';
import { movementStatusLabel, PAYMENT_CHANNEL_LABELS } from '../utils/bookingForms';
import type { PaymentProofProps } from '../interfaces/createBooking.interface';
import '../styles/PaymentProof.css';

/** Comprobante que envió el cliente: captura y datos del movimiento para verificarlo antes de aprobarlo. */
export const PaymentProof = ({ isOpen, movement, currency, onClose }: PaymentProofProps) => (
    <Modal isOpen={isOpen} onClose={onClose} title="Comprobante de pago" description="Verifica la captura con los datos del movimiento." icon={FileImage}>
        {movement && (
            <div className="payment_proof">
                {movement.proofUrl && (
                    <figure className="proof_image">
                        <img src={resolveImageUrl(movement.proofUrl)} alt="Captura del comprobante de pago" />
                    </figure>
                )}

                <dl className="proof_data">
                    <div><dt>Método</dt><dd>{movement.paymentTypeName ?? 'Pago'}</dd></div>
                    <div><dt>Monto</dt><dd>{formatMoney(movement.amount, currency)}</dd></div>
                    <div><dt>N.º de operación</dt><dd>{movement.proofNumber ?? 'Sin número'}</dd></div>
                    <div><dt>Estado</dt><dd className={`proof_status status_${movement.status.toLowerCase()}`}>{movementStatusLabel(movement)}</dd></div>
                    <div><dt>Canal</dt><dd>{PAYMENT_CHANNEL_LABELS[movement.channel]}</dd></div>
                    <div><dt>Enviado</dt><dd>{formatDateTime(movement.createdAt)}</dd></div>
                </dl>
            </div>
        )}
    </Modal>
);
