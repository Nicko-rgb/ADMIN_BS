import type { BillingPeriod } from '../../../shared/interfaces/catalog.interface';
import type { InvoiceStatus, InvoiceType } from './invoice.interface';

export type ReportGroupBy = 'day' | 'month';
export type ReportPreset = 'this_month' | 'last_3_months' | 'last_6_months' | 'last_12_months' | 'this_year' | 'custom';
export type ReportSubscriptionState = 'ACTIVE' | 'PAST_DUE' | 'SUSPENDED' | 'CANCELED' | 'ENDED' | 'PENDING';

// Filtros tal como viven en la URL del reporte.
export interface ReportFilters {
    preset: ReportPreset;
    from: string;
    to: string;
    groupBy: ReportGroupBy;
    planPublicId: string;
    billingPeriod: '' | BillingPeriod;
    countryId: string;
}

export interface ReportQueryParams {
    from: string;
    to: string;
    groupBy: ReportGroupBy;
    planPublicId?: string;
    billingPeriod?: BillingPeriod;
    countryId?: number;
}

export interface ReportRevenueSummary {
    gross: number;
    fee: number;
    refunded: number;
    net: number;
    charges: number;
    payingSubscriptions: number;
    averagePerSubscription: number;
    newSubscriptions: number;
}

export interface ReportSubscriptionSummary {
    effective: number;
    mrr: number;
    churned: number;
    byState: Record<ReportSubscriptionState, number>;
}

export interface ReportSeriesPoint {
    period: string;
    gross: number;
    fee: number;
    refunded: number;
    net: number;
    plans: Record<string, number>;
}

export interface ReportPlanSlice {
    code: string;
    name: string;
    total: number;
}

export interface ReportDashboard {
    revenue: ReportRevenueSummary;
    subscriptions: ReportSubscriptionSummary;
    series: ReportSeriesPoint[];
    seriesPlans: Omit<ReportPlanSlice, 'total'>[];
    byPlan: ReportPlanSlice[];
    byBillingPeriod: { billingPeriod: BillingPeriod; total: number }[];
}

export interface ReportCharge {
    publicId: string;
    paidAt: string;
    companyName: string;
    countryName: string;
    planName: string;
    billingPeriod: BillingPeriod;
    type: InvoiceType;
    status: InvoiceStatus;
    amount: number;
    fee: number;
    net: number;
    currency: string;
    periodStart: string;
    periodEnd: string;
}

// Plan como serie del gráfico, con su color fijo.
export interface ReportChartPlan {
    code: string;
    name: string;
    color: string;
}

// Punto del gráfico de ingresos: montos del período y uno por plan.
export interface RevenueChartPoint {
    period: string;
    label: string;
    gross: number;
    fee: number;
    refunded: number;
    net: number;
    [planCode: string]: number | string;
}

export interface ReportKpi {
    key: string;
    label: string;
    value: string;
    hint: string;
}

export interface ReportStateRow {
    state: ReportSubscriptionState;
    label: string;
    tone: 'success' | 'warning' | 'danger' | 'neutral' | 'info';
    total: number;
}

export interface ReportOption {
    value: string;
    label: string;
}
