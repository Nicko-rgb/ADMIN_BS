// Rango Unicode "Combining Diacritical Marks" (U+0300-U+036F) construido por
// codigo numerico para evitar caracteres invisibles sueltos en el archivo fuente.
const DIACRITICS = new RegExp('[' + String.fromCharCode(768) + '-' + String.fromCharCode(879) + ']', 'g');

// Normaliza un string quitando tildes/acentos y pasando a minusculas -- permite busquedas insensibles a acentos ("mexico" encuentra "Mexico" con tilde).
export const normalizeStr = (str: unknown): string =>
    String(str ?? '')
        .toLowerCase()
        .normalize('NFD')
        .replace(DIACRITICS, '');

// Antepone el código de país al número local para mostrar (ej. "+51 999888777") -- el backend
// nunca los concatena, guarda el número local puro y expone el country.phoneCode aparte.
export const formatPhone = (phoneCode: string | null | undefined, phone: string | null | undefined): string => {
    if (!phone) return '';
    return phoneCode ? `${phoneCode} ${phone}` : phone;
};

// Completa una ruta relativa de archivo (/uploads/...) a URL absoluta lista para <img>.
// El backend sirve /uploads/... en la raíz, no bajo /api (ver app.ts) — VITE_API_URL
// puede terminar en /api/v2, así que se recorta. Las absolutas se devuelven tal cual.
export const resolveImageUrl = (url: string | null | undefined): string => {
    if (!url) return '';
    if (/^https?:\/\//.test(url)) return url;
    const apiRoot = (import.meta.env.VITE_API_URL as string | undefined ?? '').replace(/\/api(?:\/v2)?\/?$/, '');
    return `${apiRoot}${url}`;
};

// Comisión de un tipo de pago: `3.99% + S/ 1.00` (porcentaje guardado como fracción); null si no hay comisión.
export const formatPaymentCommission = (
    percentage: string | null,
    fixed: string | null,
    currencySymbol: string | null = null,
): string | null => {
    const percent = percentage && Number(percentage) > 0
        ? `${(Number(percentage) * 100).toFixed(2)}%`
        : null;

    const fixedAmount = fixed && Number(fixed) > 0
        ? `${currencySymbol ? `${currencySymbol} ` : ''}${Number(fixed).toFixed(2)}`
        : null;

    return [percent, fixedAmount].filter(Boolean).join(' + ') || null;
};
