import type { BillingPeriod } from './subscription.interface';

export type InvoiceStatus = 'PAID' | 'GRANTED';

export type InvoiceType = 'INITIAL' | 'SELF_RENEWAL' | 'ADMIN_CHANGE' | 'MANUAL';

// Factura de la suscripción — `GET /api/v2/saas/subscription/:tenantId/invoices`.
export interface SubscriptionInvoice {
    publicId: string;
    planName: string;
    billingPeriod: BillingPeriod;
    periodStart: string;
    periodEnd: string;
    amount: number;
    currency: string;
    status: InvoiceStatus;
    type: InvoiceType;
    paidAt: string | null;
}
