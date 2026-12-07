import { useEffect, useState } from 'react';
import SubscriptionService from '../service/subscriptionService';
import CatalogActiveService from '../../../shared/service/catalogActiveService';
import { handleApiError } from '../../../shared/utils/errorHandler';
import toast from '../../../shared/utils/toast';
import type { Plan } from '../../../shared/interfaces/catalog.interface';
import type { BillingPeriod, CompanySubscription } from '../interfaces/subscription.interface';

// Adquirir plan sin suscripción vigente: elige plan y período, y el backend envía el link de pago al correo.
export const usePurchasePlan = (tenantId: string | undefined, subscription: CompanySubscription | null, onPurchased: () => void) => {
    const [isPurchaseOpen, setIsPurchaseOpen] = useState(false);
    const [plans, setPlans] = useState<Plan[] | null>(null);
    const [selectedPlanId, setSelectedPlanId] = useState('');
    const [billingPeriod, setBillingPeriod] = useState<BillingPeriod>('monthly');
    const [isPurchasing, setIsPurchasing] = useState(false);

    useEffect(() => {
        if (!isPurchaseOpen || plans) return;
        let isCurrent = true;
        CatalogActiveService.listPlans()
            .then((items) => { if (isCurrent) setPlans(items); })
            .catch((err: unknown) => {
                if (!isCurrent) return;
                toast.error(handleApiError(err));
                setIsPurchaseOpen(false);
            });
        return () => { isCurrent = false; };
    }, [isPurchaseOpen, plans]);

    const openPurchase = () => {
        setSelectedPlanId(subscription?.plan?.publicId ?? '');
        setBillingPeriod(subscription?.billingPeriod ?? 'monthly');
        setIsPurchaseOpen(true);
    };
    const closePurchase = () => setIsPurchaseOpen(false);

    const confirmPurchase = async () => {
        if (!tenantId || !selectedPlanId) return;
        setIsPurchasing(true);
        try {
            const res = await SubscriptionService.purchasePlan(tenantId, { planPublicId: selectedPlanId, billingPeriod });
            toast.success(res.message);
            closePurchase();
            onPurchased();
        } catch (err) {
            toast.error(handleApiError(err));
        } finally {
            setIsPurchasing(false);
        }
    };

    return {
        isPurchaseOpen, isPurchasing, isLoadingPlans: isPurchaseOpen && !plans, plans: plans ?? [],
        selectedPlanId, billingPeriod, openPurchase, closePurchase, selectPlan: setSelectedPlanId, selectBillingPeriod: setBillingPeriod, confirmPurchase,
    };
};

export default usePurchasePlan;
