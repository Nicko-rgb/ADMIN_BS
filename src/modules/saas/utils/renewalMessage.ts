import { formatMediumDate } from '../../../shared/utils/formatDate';
import type { CompanySubscription } from '../interfaces/subscription.interface';

export interface RenewalMessage {
    text: string;
    tone: 'info' | 'warning' | 'danger';
}

// Frase que explica qué pasa con la suscripción al terminar el período actual.
export const describeRenewal = (subscription: CompanySubscription): RenewalMessage => {
    const { status, isEffective, cancelAtPeriodEnd, gateway, currentPeriodEnd } = subscription;
    const date = formatMediumDate(currentPeriodEnd);

    if (status === 'PENDING') return { text: 'Tu suscripción se activará cuando se confirme el primer pago.', tone: 'warning' };
    if (!isEffective) {
        return { text: currentPeriodEnd ? `Tu plan no está vigente. El último período terminó el ${date}.` : 'Tu plan no está vigente.', tone: 'danger' };
    }
    if (status === 'CANCELED' || cancelAtPeriodEnd) {
        return { text: `Cancelaste la renovación. Tu plan seguirá vigente hasta el ${date}.`, tone: 'warning' };
    }
    if (status === 'PAST_DUE') return { text: `No pudimos cobrar la renovación del ${date}. Revisa tu medio de pago.`, tone: 'danger' };
    if (!currentPeriodEnd) return { text: 'Tu plan no tiene fecha de vencimiento.', tone: 'info' };
    if (gateway !== 'MERCADOPAGO') return { text: `Tu plan está vigente hasta el ${date}.`, tone: 'info' };
    return { text: `Tu suscripción se renovará automáticamente el ${date}.`, tone: 'info' };
};
