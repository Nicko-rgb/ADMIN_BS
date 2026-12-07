import type { InvoiceStatus, InvoiceType } from '../interfaces/invoice.interface';
import type { SubscriptionPaymentCard } from '../interfaces/subscription.interface';

export const BILLING_PERIOD_LABELS: Record<string, string> = { monthly: 'Mensual', yearly: 'Anual' };

export const INVOICE_STATUS_LABELS: Record<InvoiceStatus, string> = {
    PAID: 'Pagada',
    GRANTED: 'Otorgada',
    REFUNDED: 'Reembolsada',
    CHARGED_BACK: 'Contracargo',
};

export const INVOICE_TYPE_LABELS: Record<InvoiceType, string> = {
    INITIAL: 'Primer pago',
    RESUBSCRIPTION: 'Nueva suscripción',
    SELF_RENEWAL: 'Renovación',
    ADMIN_CHANGE: 'Cambio de plan',
    MANUAL: 'Manual',
};

export const formatMoney = (amount: number, currency: string): string =>
    new Intl.NumberFormat('es-PE', { style: 'currency', currency }).format(amount);

const CARD_BRAND_LABELS: Record<string, string> = {
    visa: 'Visa', debvisa: 'Visa', master: 'Mastercard', debmaster: 'Mastercard',
    amex: 'American Express', diners: 'Diners Club',
};

const CARD_TYPE_LABELS: Record<string, string> = { credit_card: 'crédito', debit_card: 'débito', prepaid_card: 'prepago' };

// Ej.: "Mastercard crédito •••• 0604".
export const formatPaymentCard = ({ brand, type, lastFour }: SubscriptionPaymentCard): string => {
    const name = brand ? CARD_BRAND_LABELS[brand] ?? brand : 'Tarjeta';
    const kind = type ? CARD_TYPE_LABELS[type] ?? '' : '';
    return `${[name, kind].filter(Boolean).join(' ')} •••• ${lastFour}`;
};
