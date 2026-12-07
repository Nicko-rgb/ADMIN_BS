import { apiService } from '../../../shared/utils/apiService';
import type { PaginatedResponse } from '../../../shared/interfaces/pagination.interface';
import type { SubscriptionInvoice } from '../interfaces/invoice.interface';
import type { PurchasePlanPayload, UpdateCardPayload } from '../interfaces/subscription.interface';

class SubscriptionService {
    static async listInvoices(tenantId: string, page: number, limit: number): Promise<PaginatedResponse<SubscriptionInvoice>> {
        const res = await apiService.get(`/saas/subscription/${tenantId}/invoices`, { params: { page, limit } });
        return res.data;
    }

    static async cancel(tenantId: string): Promise<{ message: string }> {
        const res = await apiService.post(`/saas/subscription/${tenantId}/cancel`);
        return { message: res.data.message };
    }

    static async reactivate(tenantId: string): Promise<{ message: string }> {
        const res = await apiService.post(`/saas/subscription/${tenantId}/reactivate`);
        return { message: res.data.message };
    }

    static async resendPaymentLink(tenantId: string): Promise<{ message: string }> {
        const res = await apiService.post(`/saas/subscription/${tenantId}/payment-link`);
        return { message: res.data.message };
    }

    static async purchasePlan(tenantId: string, payload: PurchasePlanPayload): Promise<{ message: string }> {
        const res = await apiService.post(`/saas/subscription/${tenantId}/purchase`, payload);
        return { message: res.data.message };
    }

    static async updateCard(tenantId: string, payload: UpdateCardPayload): Promise<{ message: string }> {
        const res = await apiService.put(`/saas/subscription/${tenantId}/card`, payload);
        return { message: res.data.message };
    }

    static async syncWithGateway(companyPublicId: string): Promise<{ message: string }> {
        const res = await apiService.post(`/saas/subscription/${companyPublicId}/sync`);
        return { message: res.data.message };
    }
}

export default SubscriptionService;
