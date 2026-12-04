import type { PersonPayload } from '../../../shared/interfaces/personForm.interface';
import type { TenantFormErrors } from '../utils/tenantForm';

// Paso 1 — datos de la empresa. ubigeo_id es el distrito (nivel 3) final, resuelto por la
// cascada departamento → provincia → distrito, no un campo que el admin tipee directo.
export interface CompanyStepForm {
    name: string;
    document: string;
    country_id: number;
    ubigeo_id: number;
    address: string;
    phone_cell: string;
    phone: string;
}

export type CompanyStepErrors = TenantFormErrors<CompanyStepForm>;

export type BillingPeriod = 'monthly' | 'yearly';

// Paso 3 — plan elegido y periodicidad de facturación (por public_id, nunca id interno).
export interface PlanStepForm {
    plan_public_id: string;
    billing_period: BillingPeriod;
}

// Payload de POST /companys/register — mismo shape que valida el backend (registerCompanySchema).
// `owner` sale de toPersonPayload.
export interface RegisterCompanyPayload {
    company: CompanyStepForm;
    owner?: PersonPayload;
    plan?: PlanStepForm;
    source_company_public_id?: string;
}
