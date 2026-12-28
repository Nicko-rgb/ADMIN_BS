// Formato numérico de toda la app: miles con coma y decimales con punto (es-PE); la moneda la da quien llama.
const amountFormat = new Intl.NumberFormat('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// Monto con 2 decimales — 1234.5 → '1,234.50'.
export const formatAmount = (amount: string | number): string => amountFormat.format(Number(amount));

// Monto precedido por el código o símbolo de moneda — 'PEN 1,234.50', 'S/ 1,234.50'.
export const formatMoney = (amount: string | number, currency?: string | null): string =>
    `${currency ?? ''} ${formatAmount(amount)}`.trim();

// Monto con el símbolo oficial de la moneda ISO — formatCurrency(1234.5, 'PEN') → 'S/ 1,234.50'.
export const formatCurrency = (amount: number, currency: string): string =>
    new Intl.NumberFormat('es-PE', { style: 'currency', currency }).format(amount);

// Monto abreviado para ejes de gráficos — formatCompactMoney(12500, 'PEN') → 'S/ 12.5 K'.
export const formatCompactMoney = (amount: number, currency: string): string =>
    new Intl.NumberFormat('es-PE', { style: 'currency', currency, notation: 'compact', maximumFractionDigits: 1 }).format(amount);
