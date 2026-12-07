import { Crown, Send } from 'lucide-react';
import { Button, LoadingScreen, Modal, PlanPicker } from '../../../shared/components';
import type { Plan } from '../../../shared/interfaces/catalog.interface';
import type { BillingPeriod } from '../interfaces/subscription.interface';
import '../styles/PurchasePlanModal.css';

interface PurchasePlanModalProps {
    isOpen: boolean;
    isPurchasing: boolean;
    isLoadingPlans: boolean;
    plans: Plan[];
    selectedPlanId: string;
    billingPeriod: BillingPeriod;
    onClose: () => void;
    onSelectPlan: (publicId: string) => void;
    onSelectBillingPeriod: (period: BillingPeriod) => void;
    onConfirm: () => void;
}

export const PurchasePlanModal = ({
    isOpen, isPurchasing, isLoadingPlans, plans, selectedPlanId, billingPeriod,
    onClose, onSelectPlan, onSelectBillingPeriod, onConfirm,
}: PurchasePlanModalProps) => (
    <Modal
        isOpen={isOpen}
        isLoading={isPurchasing}
        onClose={onClose}
        title="Adquirir plan"
        description="Elige tu plan. Te enviaremos el link de pago a tu correo y tu suscripción se activará cuando se confirme el pago."
        icon={Crown}
        size="lg"
    >
        <div className="purchase_plan_modal">
            {isLoadingPlans ? <LoadingScreen message="Cargando planes..." size="sm" /> : (
                <PlanPicker
                    plans={plans}
                    billingPeriod={billingPeriod}
                    selectedPlanId={selectedPlanId}
                    onSelectBillingPeriod={onSelectBillingPeriod}
                    onSelectPlan={onSelectPlan}
                />
            )}
            <div className="form_actions">
                <Button text="Cancelar" color="secondary" onClick={onClose} disabled={isPurchasing} />
                <Button text="Enviar link de pago" icon={Send} loading={isPurchasing} disabled={!selectedPlanId || isLoadingPlans} onClick={onConfirm} />
            </div>
        </div>
    </Modal>
);

export default PurchasePlanModal;
