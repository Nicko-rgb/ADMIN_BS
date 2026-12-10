import { apiService } from '../utils/apiService';
import type { CompanyContextData } from '../interfaces/session.interface';
import type { PageTourStatus } from '../interfaces/header.interface';

// Recursos globales del panel: árbol del tenant y tours de página del usuario.
class ContextService {
    // Árbol del tenant: empresa → sucursales → espacios, con moneda, horario y `access` por nodo.
    static async getContextTenant(tenantId: string): Promise<CompanyContextData> {
        const res = await apiService.get(`/companys/public/tree-tenant/${encodeURIComponent(tenantId)}`);
        return res.data.data;
    }

    static async getPageTour(pageKey: string): Promise<PageTourStatus> {
        const res = await apiService.get('/users/me/page-tour', { params: { pageKey } });
        return res.data.data;
    }

    static async completePageTour(pageKey: string): Promise<PageTourStatus> {
        const res = await apiService.put('/users/me/page-tour', { pageKey });
        return res.data.data;
    }
}

export default ContextService;
