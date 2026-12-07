import { formatMediumDate } from '../../../shared/utils/formatDate';
import type { CompanySubscription } from '../interfaces/subscription.interface';

export interface RenewalMessage {
    text: string;
    tone: 'info' | 'warning' | 'danger';
}

// Frase que explica qué pasa con la suscripción al terminar el período actual.
export const describeRenewal = (subscription: CompanySubscription): RenewalMessage => {
    const { status, isEffective, cancelAtPeriodEnd, gateway, currentPeriodEnd, paymentLinkExpiresAt } = subscription;
    const date = formatMediumDate(currentPeriodEnd);

    if (status === 'PENDING') {
        return paymentLinkExpiresAt && new Date(paymentLinkExpiresAt) > new Date()
            ? { text: `Te enviamos el link de pago a tu correo; vence el ${formatMediumDate(paymentLinkExpiresAt)}. Tu suscripción se activará cuando se confirme el pago.`, tone: 'warning' }
            : { text: 'No tienes un link de pago vigente. Adquiere un plan para activar tu suscripción.', tone: 'danger' };
    }
    if (!isEffective) {
        return { text: currentPeriodEnd ? `Tu suscripción no está vigente. El último período terminó el ${date}.` : 'Tu suscripción no está vigente.', tone: 'danger' };
    }
    if (status === 'CANCELED' || cancelAtPeriodEnd) {
        return { text: `Cancelaste tu suscripción. Seguirá vigente hasta el ${date}.`, tone: 'warning' };
    }
    if (status === 'PAST_DUE') return { text: `No pudimos cobrar la renovación del ${date}. Revisa tu medio de pago.`, tone: 'danger' };
    if (!currentPeriodEnd) return { text: 'Tu suscripción no tiene fecha de vencimiento.', tone: 'info' };
    if (gateway !== 'MERCADOPAGO') return { text: `Tu suscripción está vigente hasta el ${date}.`, tone: 'info' };
    return { text: `Tu suscripción se renovará automáticamente el ${date}.`, tone: 'info' };
};
