import type { InvoiceStatus, InvoiceType } from '../interfaces/invoice.interface';

export const BILLING_PERIOD_LABELS: Record<string, string> = { monthly: 'Mensual', yearly: 'Anual' };

export const INVOICE_STATUS_LABELS: Record<InvoiceStatus, string> = { PAID: 'Pagada', GRANTED: 'Otorgada' };

export const INVOICE_TYPE_LABELS: Record<InvoiceType, string> = {
    INITIAL: 'Primer pago',
    SELF_RENEWAL: 'Renovación',
    ADMIN_CHANGE: 'Cambio de plan',
    MANUAL: 'Manual',
};

export const formatMoney = (amount: number, currency: string): string =>
    new Intl.NumberFormat('es-PE', { style: 'currency', currency }).format(amount);
