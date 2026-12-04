import { useCallback, useEffect, useState } from 'react';
import PlanUsageService from '../service/planUsageService';
import { handleApiError } from '../../../shared/utils/errorHandler';
import toast from '../../../shared/utils/toast';
import type { PlanUsage } from '../interfaces/planUsage.interface';

// Suscripción y consumo del tenant; sin tenant no hace request.
export const usePlanUsage = (tenantId?: string | null) => {
    const [result, setResult] = useState<{ tenantId: string; data: PlanUsage | null }>({ tenantId: '', data: null });
    const [reloadToken, setReloadToken] = useState(0);

    useEffect(() => {
        if (!tenantId) return;

        let isCurrent = true;
        PlanUsageService.getByTenantId(tenantId)
            .then((data) => { if (isCurrent) setResult({ tenantId, data }); })
            .catch((err: unknown) => {
                if (!isCurrent) return;
                setResult({ tenantId, data: null });
                toast.error(handleApiError(err));
            });

        return () => { isCurrent = false; };
    }, [tenantId, reloadToken]);

    const reloadPlanUsage = useCallback(() => setReloadToken((token) => token + 1), []);
    const isLoaded = Boolean(tenantId) && result.tenantId === tenantId;

    return {
        planUsage: isLoaded ? result.data : null,
        isLoadingPlanUsage: Boolean(tenantId) && !isLoaded,
        reloadPlanUsage,
    };
};

export default usePlanUsage;
