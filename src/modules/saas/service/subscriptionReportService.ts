import { isAxiosError } from 'axios';
import { apiService } from '../../../shared/utils/apiService';
import type { PaginatedResponse } from '../../../shared/interfaces/pagination.interface';
import type { ReportCharge, ReportDashboard, ReportQueryParams } from '../interfaces/subscriptionReport.interface';

const EXPORT_TIMEOUT_MS = 60000;

class SubscriptionReportService {
    static async getDashboard(params: ReportQueryParams): Promise<ReportDashboard> {
        const res = await apiService.get('/saas/subscription-report/dashboard', { params });
        return res.data.data;
    }

    static async listCharges(params: ReportQueryParams, page: number, limit: number): Promise<PaginatedResponse<ReportCharge>> {
        const res = await apiService.get('/saas/subscription-report/charges', { params: { ...params, groupBy: undefined, page, limit } });
        return res.data;
    }

    // Descarga el Excel; si falla, deja el error del backend legible para handleApiError.
    static async exportExcel(params: ReportQueryParams): Promise<Blob> {
        try {
            const res = await apiService.get('/saas/subscription-report/export', { params, responseType: 'blob', timeout: EXPORT_TIMEOUT_MS });
            return res.data;
        } catch (err) {
            if (isAxiosError(err) && err.response?.data instanceof Blob) {
                err.response.data = await err.response.data.text().then((text) => JSON.parse(text)).catch(() => null);
            }
            throw err;
        }
    }
}

export default SubscriptionReportService;
