import { apiService } from '../utils/apiService';
import type { CompanyContextData } from '../interfaces/session.interface';

/**
 * Árbol del tenant: empresa → sucursales → espacios, moneda, ventana operativa y
 * `access` por nodo. Cada página lo pide con el `tenantId` de la entidad que muestra.
 */
class ContextService {
    static async getContext(tenantId: string): Promise<CompanyContextData> {
        const res = await apiService.get(`/companys/public/tree-tenant/${encodeURIComponent(tenantId)}`);
        return res.data.data;
    }
}

export default ContextService;
