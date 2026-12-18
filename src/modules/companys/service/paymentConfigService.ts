import { apiService } from '../../../shared/utils/apiService';
import type { PaymentType } from '../../../shared/interfaces/catalog.interface';
import type {
    ManualPaymentAccount, ManualPaymentAccountFormValues,
    ConnectMercadoPagoPayload, ConnectMercadoPagoResult, MercadoPagoStatus,
} from '../interfaces/paymentConfig.interface';

/**
 * Datos de Configuración de pagos.
 *
 * El árbol empresa → sucursales sale de `shared/service/contextService`
 * (misma fuente que el login), así que la pantalla no depende de
 * `company.view`/`sucursal.view`. Sin try/catch: los errores los maneja el hook.
 */
class PaymentConfigService {
    static async listManualAccounts(branchId: string): Promise<ManualPaymentAccount[]> {
        const res = await apiService.get(`/payment-config/${branchId}/manual-accounts`);
        return res.data.data;
    }

    static async getManualAccount(branchId: string, typeId: number): Promise<ManualPaymentAccount | null> {
        const res = await apiService.get(`/payment-config/${branchId}/manual-accounts/${typeId}`);
        return res.data.data;
    }

    static async saveManualAccount(branchId: string, typeId: number, payload: ManualPaymentAccountFormValues, qrFile: File | null, removeQr: boolean): Promise<ManualPaymentAccount> {
        const data = new FormData();
        Object.entries(payload).forEach(([key, value]) => data.append(key, value));
        data.append('remove_qr', String(removeQr));
        if (qrFile) data.append('account_qr', qrFile);
        const res = await apiService.put(`/payment-config/${branchId}/manual-accounts/${typeId}`, data);
        return res.data.data;
    }

    static async deleteManualAccount(branchId: string, typeId: number): Promise<void> {
        await apiService.delete(`/payment-config/${branchId}/manual-accounts/${typeId}`);
    }


    // Tipos activos del país de la sucursal + los globales (country_id null).
    static async listPaymentTypesByCountry(countryId: number): Promise<PaymentType[]> {
        const res = await apiService.get(`/system/payment-types/${countryId}/payment-country`);
        return res.data.data;
    }

    // URL de Mercado Pago donde se autoriza la conexión de la sucursal.
    static async getMercadoPagoAuthorizationUrl(sucursalPublicId: string): Promise<string> {
        const res = await apiService.post(`/payment-config/${sucursalPublicId}/mercadopago-oauth/authorization`);
        return res.data.data.authorizationUrl;
    }

    static async connectMercadoPago(payload: ConnectMercadoPagoPayload): Promise<ConnectMercadoPagoResult> {
        const res = await apiService.post('/payment-config/mercadopago-oauth/connection', payload);
        return { message: res.data.message, ...res.data.data };
    }

    static async getMercadoPagoStatus(sucursalPublicId: string): Promise<MercadoPagoStatus> {
        const res = await apiService.get(`/payment-config/${sucursalPublicId}/mercadopago-credential`);
        return res.data.data;
    }

    // Desconecta la cuenta: el backend elimina la credencial de la sucursal.
    static async disconnectMercadoPago(sucursalPublicId: string): Promise<string> {
        const res = await apiService.delete(`/payment-config/${sucursalPublicId}/mercadopago-credential`);
        return res.data.message;
    }
}

export default PaymentConfigService;
