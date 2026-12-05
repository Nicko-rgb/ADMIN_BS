import type { BillingPeriod, CompanySubscription, SubscriptionStatus } from './subscription.interface';

// Uso de un límite del plan — `max` en null cuando el plan lo tiene ilimitado.
export interface PlanLimitUsage {
    used: number;
    max: number | null;
}

// Empresa titular de la suscripción.
export interface PlanPrimaryCompany {
    publicId: string;
    name: string;
}

// Nivel de notificaciones del plan: 'basic' (solo email) o 'full' (todos los canales).
export type PlanNotificationsTier = 'basic' | 'full';

export interface PlanBranchUsage {
    publicId: string;
    spaces: PlanLimitUsage;
    invoicesMonthly: { used: number | null; max: number | null };
}

export interface PlanCompanyUsage {
    publicId: string;
    isPrimary: boolean;
    /** Usuarios distintos asignados a la empresa o a sus sucursales. */
    users: PlanLimitUsage;
    subsidiaries: PlanLimitUsage;
    branches: PlanBranchUsage[];
}

// Suscripción del tenant y su consumo — `GET /api/v2/saas/plan-usage/:tenantId`.
export interface PlanUsage {
    subscription: {
        planName: string;
        planCode: string;
        status: SubscriptionStatus;
        isEffective: boolean;
        billingPeriod: BillingPeriod | null;
        currentPeriodStart: string | null;
        currentPeriodEnd: string | null;
        cancelAtPeriodEnd: boolean;
    };
    features: { notificationsTier: PlanNotificationsTier; advancedReports: boolean };
    companies: PlanLimitUsage;
    companyUsage: PlanCompanyUsage[];
}

export interface PlanCompanyUsageDetail extends PlanCompanyUsage {
    name: string;
    branches: (PlanBranchUsage & { name: string })[];
}

export interface PlanUsageOverview {
    company: PlanPrimaryCompany;
    subscription: CompanySubscription;
    companies: PlanLimitUsage;
    companyUsage: PlanCompanyUsageDetail[];
    isOwner: boolean;
    invoicesTrackingAvailable: boolean;
    updatedAt: string;
}

export interface PlanUsageAlert {
    key: string;
    message: string;
    tone: 'warning' | 'danger';
}
