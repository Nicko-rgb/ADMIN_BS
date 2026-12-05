import { usePermission } from '../../../shared/hooks/usePermission';

// Reporte de suscripciones de la plataforma (system).
export const useSubscriptionsReport = () => {
    const can = usePermission();
    return { canView: can('subscription.report_view') };
};

export default useSubscriptionsReport;
