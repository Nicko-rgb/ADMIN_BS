import { useState } from 'react';
import type { CardPayment } from '@mercadopago/sdk-react';
import type { ComponentProps } from 'react';
import SubscriptionService from '../service/subscriptionService';
import { useSessionStore } from '../../../shared/store/sessionStore';
import { handleApiError } from '../../../shared/utils/errorHandler';
import toast from '../../../shared/utils/toast';
import type { CompanySubscription } from '../interfaces/subscription.interface';

type CardSubmit = ComponentProps<typeof CardPayment>['onSubmit'];

// Cambio de tarjeta de la suscripción: el Brick tokeniza en MercadoPago y aquí solo viaja el token.
export const useUpdateCard = (tenantId: string | undefined, subscription: CompanySubscription | null, onUpdated: () => void) => {
    const payerEmail = useSessionStore((state) => state.user?.email) ?? undefined;
    const [isCardOpen, setIsCardOpen] = useState(false);
    const [isSavingCard, setIsSavingCard] = useState(false);

    const plan = subscription?.plan;
    const cardAmount = Number(subscription?.billingPeriod === 'yearly' ? plan?.priceYearly : plan?.priceMonthly) || 1;

    const openCard = () => setIsCardOpen(true);
    const closeCard = () => setIsCardOpen(false);

    const submitCard: CardSubmit = async (formData, additionalData) => {
        if (!tenantId) return;
        if (!additionalData?.lastFourDigits) {
            toast.error('No se pudo leer la tarjeta. Intenta de nuevo.');
            return;
        }
        setIsSavingCard(true);
        try {
            const res = await SubscriptionService.updateCard(tenantId, {
                cardToken: formData.token,
                paymentMethodId: formData.payment_method_id,
                paymentTypeId: additionalData.paymentTypeId ?? null,
                lastFour: additionalData.lastFourDigits,
                deviceId: window.MP_DEVICE_SESSION_ID ?? null,
            });
            toast.success(res.message);
            closeCard();
            onUpdated();
        } catch (err) {
            toast.error(handleApiError(err));
            throw err;
        } finally {
            setIsSavingCard(false);
        }
    };

    return { isCardOpen, isSavingCard, openCard, closeCard, cardAmount, payerEmail, submitCard };
};

export default useUpdateCard;
