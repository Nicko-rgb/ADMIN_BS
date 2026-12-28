import { Check, Sparkles } from 'lucide-react';
import { formatMoney } from '../utils/formatNumber';
import type { BillingPeriod, Plan } from '../interfaces/catalog.interface';
import '../styles/PlanPicker.css';

const FEATURES_PREVIEW_LIMIT = 5;
const FEATURED_PLAN_CODE = 'PRO';

// "∞" cuando el límite es NULL (ilimitado).
const formatPlanLimit = (value: number | null) => (value === null ? '∞' : value);

const NOTIFICATIONS_TIER_LABELS: Record<string, string> = {
    basic: 'Notif. básicas',
    full: 'Notif. full',
};

interface PlanPickerProps {
    plans: Plan[];
    billingPeriod: BillingPeriod;
    selectedPlanId: string;
    onSelectBillingPeriod: (period: BillingPeriod) => void;
    onSelectPlan: (publicId: string) => void;
}

/** Periodicidad de facturación y tarjetas de planes para elegir uno. */
export const PlanPicker = ({ plans, billingPeriod, selectedPlanId, onSelectBillingPeriod, onSelectPlan }: PlanPickerProps) => (
    <div className="plan_picker">
        <div className="billing_toggle">
            <button type="button" className={billingPeriod === 'monthly' ? 'is_active' : ''} onClick={() => onSelectBillingPeriod('monthly')}>Mensual</button>
            <button type="button" className={billingPeriod === 'yearly' ? 'is_active' : ''} onClick={() => onSelectBillingPeriod('yearly')}>Anual</button>
        </div>

        <div className="plans_grid">
            {plans.map((plan) => {
                const isSelected = selectedPlanId === plan.publicId;
                const isFeatured = plan.code === FEATURED_PLAN_CODE;
                return (
                    <button
                        key={plan.publicId}
                        type="button"
                        className={`plan_card ${isFeatured ? 'is_feature' : ''} ${isSelected ? 'is_selected' : ''}`}
                        aria-pressed={isSelected}
                        onClick={() => onSelectPlan(plan.publicId)}
                    >
                        {isFeatured && <span className="plan_badge"><Sparkles size={13} />Más elegido</span>}

                        <div className="plan_card_header">
                            <span className="plan_name">{plan.name}</span>
                            <span className="plan_radio">{isSelected && <Check size={14} />}</span>
                        </div>

                        <div className="plan_price">
                            <strong>{formatMoney(billingPeriod === 'monthly' ? plan.priceMonthly : plan.priceYearly, 'S/')}</strong>
                            <span>/ {billingPeriod === 'monthly' ? 'mes' : 'año'}</span>
                        </div>

                        <div className="plan_limits">
                            <span className="limit_pill">{formatPlanLimit(plan.maxSubsidiaries)} Suc.</span>
                            <span className="limit_pill">{formatPlanLimit(plan.maxSpaces)} Canchas</span>
                            <span className="limit_pill">{formatPlanLimit(plan.maxUsers)} Usuarios</span>
                            <span className="limit_pill">{formatPlanLimit(plan.maxInvoicesMonthly)} Facturas/mes</span>
                            <span className="limit_pill">{NOTIFICATIONS_TIER_LABELS[plan.notificationsTier] ?? plan.notificationsTier}</span>
                            {plan.hasAdvancedReports && <span className="feature_pill">Reportes avanzados</span>}
                            {plan.allowsMultiCompany && <span className="feature_pill">Multi empresa</span>}
                        </div>

                        <ul className="plan_features">
                            {plan.features.slice(0, FEATURES_PREVIEW_LIMIT).map((feature, index) => (
                                <li key={`${feature}-${index}`}>
                                    <Check size={14} />
                                    <span>{feature}</span>
                                </li>
                            ))}
                            {plan.features.length > FEATURES_PREVIEW_LIMIT && (
                                <li className="features_more">+{plan.features.length - FEATURES_PREVIEW_LIMIT} más</li>
                            )}
                        </ul>
                    </button>
                );
            })}
        </div>
    </div>
);

export default PlanPicker;
