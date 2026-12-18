import type { MedibleImageFile } from '../../../shared/components/MedibleImage';
import type { PaymentType } from '../../../shared/interfaces/catalog.interface';

/** Error de la carga principal de la página — mismo criterio que el resto del módulo. */
export type PaymentConfigErrorStatus = 'not_found' | 'forbidden' | 'unknown';

/** Empresa del árbol, con su país resuelto desde el catálogo de países. */
export interface PaymentConfigCompany {
    publicId: string;
    name: string;
    country: { name: string; flagUrl: string };
}

/** Sucursal en alcance del árbol de empresa, con su país resuelto. */
export interface PaymentConfigBranch {
    publicId: string;
    name: string;
    address: string;
    countryId: number;
    countryName: string;
    status: 'ACTIVE' | 'INACTIVE' | 'MAINTENANCE' | null;
    /** Mercado Pago solo opera en Perú. */
    supportsMercadoPago: boolean;
}

/** Tipos de pago, cuentas manuales y cuenta de Mercado Pago de la sucursal seleccionada. */
export interface PaymentConfigDetail {
    types: PaymentType[];
    accounts: ManualPaymentAccount[];
    mpAccount: MercadoPagoStatus | null;
}

/** Tipo de pago listo para pintar, con la cuenta manual que le corresponde. */
export interface PaymentTypeItem {
    type: PaymentType;
    account: ManualPaymentAccount | null;
    usesMercadoPago: boolean;
    isCash: boolean;
    /** Cuenta manual activa, o Mercado Pago conectado si el tipo lo usa. */
    isConnected: boolean;
}

export interface PaymentTypeGroup {
    category: string;
    items: PaymentTypeItem[];
}

/** Modal abierto de un tipo de pago; `key` reinicia el borrador en cada apertura. */
export interface PaymentFormState {
    item: PaymentTypeItem;
    isOpen: boolean;
    key: number;
}

/** Ambiente de la cuenta de Mercado Pago conectada. */
export type MercadoPagoEnvironment = 'SANDBOX' | 'PRODUCTION';

/** Titular de la cuenta de Mercado Pago y quién la conectó. */
export interface MercadoPagoAccount {
    id: string | null;
    name: string | null;
    email: string | null;
    connectedBy: string | null;
    connectedAt: string | null;
}

/** Estado de la cuenta de Mercado Pago de una sucursal. */
export interface MercadoPagoStatus {
    connected: boolean;
    /** La cuenta existe pero dejó de autorizar los cobros. */
    needsReconnect: boolean;
    environment: MercadoPagoEnvironment | null;
    account: MercadoPagoAccount | null;
}

/** Datos con los que Mercado Pago devuelve al usuario tras autorizar. */
export interface ConnectMercadoPagoPayload {
    code: string;
    state: string;
}

/** Sucursal que quedó conectada. */
export interface ConnectMercadoPagoResult {
    message: string;
    tenantId: string;
    sucursalPublicId: string;
}

export interface ManualPaymentAccountFormValues {
    account_alias: string;
    account_name: string;
    account_number: string;
    bank_name: string;
}

export interface ManualPaymentAccount {
    paymentTypeId: number;
    account_alias: string | null;
    account_name: string | null;
    account_number: string | null;
    qr_url: string | null;
    qr: MedibleImageFile | null;
    bank_name: string | null;
    isActive: boolean;
}
