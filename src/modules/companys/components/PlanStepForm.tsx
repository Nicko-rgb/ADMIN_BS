import { CreditCard } from 'lucide-react';
import { FormSection, PlanPicker } from '../../../shared/components';
import type { Plan } from '../../../shared/interfaces/catalog.interface';
import type { PlanStepForm as PlanStepFormData } from '../interfaces/companyRegistration.interface';

interface PlanStepFormProps {
    plans: Plan[];
    form: PlanStepFormData;
    setField: (name: keyof PlanStepFormData) => (value: string | number) => void;
}

/** Paso "plan" del alta: periodicidad de facturación y tarjetas de planes. */
export const PlanStepForm = ({ plans, form, setField }: PlanStepFormProps) => (
    <FormSection title="Plan de suscripción" icon={CreditCard}>
        <PlanPicker
            plans={plans}
            billingPeriod={form.billing_period}
            selectedPlanId={form.plan_public_id}
            onSelectBillingPeriod={setField('billing_period')}
            onSelectPlan={setField('plan_public_id')}
        />
    </FormSection>
);

export default PlanStepForm;
