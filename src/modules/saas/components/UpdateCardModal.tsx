import { CardPayment, initMercadoPago } from '@mercadopago/sdk-react';
import type { ComponentProps } from 'react';
import { CreditCard } from 'lucide-react';
import { Modal } from '../../../shared/components';
import '../styles/UpdateCardModal.css';

initMercadoPago(import.meta.env.VITE_MP_PUBLIC_KEY, { locale: 'es-PE' });

type CardSubmit = ComponentProps<typeof CardPayment>['onSubmit'];

interface UpdateCardModalProps {
    isOpen: boolean;
    isSaving: boolean;
    amount: number;
    payerEmail?: string;
    onClose: () => void;
    onSubmit: CardSubmit;
}

const CARD_CUSTOMIZATION = {
    paymentMethods: { maxInstallments: 1 },
    visual: { hideFormTitle: true, texts: { formSubmit: 'Guardar tarjeta' } },
};

export const UpdateCardModal = ({ isOpen, isSaving, amount, payerEmail, onClose, onSubmit }: UpdateCardModalProps) => (
    <Modal
        isOpen={isOpen}
        isLoading={isSaving}
        onClose={onClose}
        title="Actualizar tarjeta"
        description="No se te cobrará nada ahora. El próximo cobro de tu suscripción se hará con esta tarjeta."
        icon={CreditCard}
    >
        <div className="update_card_modal">
            <CardPayment
                initialization={{ amount, payer: { email: payerEmail } }}
                customization={CARD_CUSTOMIZATION}
                locale="es-PE"
                onSubmit={onSubmit}
            />
        </div>
    </Modal>
);

export default UpdateCardModal;
