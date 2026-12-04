import { apiService } from '../../../shared/utils/apiService';
import type { PlanUsage, PlanUsageOverview } from '../interfaces/planUsage.interface';

// Suscripción del tenant y el consumo de cada límite del plan.
class PlanUsageService {
    static async getByTenantId(tenantId: string): Promise<PlanUsage> {
        const res = await apiService.get(`/saas/plan-usage/${tenantId}`);
        return res.data.data;
    }

    static async getOverview(tenantId: string): Promise<PlanUsageOverview> {
        const res = await apiService.get(`/saas/plan-usage/${tenantId}/overview`);
        return res.data.data;
    }
}

export default PlanUsageService;
