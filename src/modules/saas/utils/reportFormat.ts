import type { ReportOption, ReportPreset, ReportStateRow } from '../interfaces/subscriptionReport.interface';

export const PRESET_OPTIONS: ReportOption[] = [
    { value: 'this_month', label: 'Este mes' },
    { value: 'last_3_months', label: 'Últimos 3 meses' },
    { value: 'last_6_months', label: 'Últimos 6 meses' },
    { value: 'last_12_months', label: 'Últimos 12 meses' },
    { value: 'this_year', label: 'Este año' },
    { value: 'custom', label: 'Personalizado' },
];

export const GROUP_BY_OPTIONS: ReportOption[] = [
    { value: 'month', label: 'Por mes' },
    { value: 'day', label: 'Por día' },
];

export const BILLING_PERIOD_OPTIONS: ReportOption[] = [
    { value: 'monthly', label: 'Mensual' },
    { value: 'yearly', label: 'Anual' },
];

export const REPORT_STATES: Omit<ReportStateRow, 'total'>[] = [
    { state: 'ACTIVE', label: 'Activas', tone: 'success' },
    { state: 'PAST_DUE', label: 'Pago atrasado', tone: 'warning' },
    { state: 'CANCELED', label: 'Canceladas (aún vigentes)', tone: 'info' },
    { state: 'PENDING', label: 'Pendientes de pago', tone: 'warning' },
    { state: 'SUSPENDED', label: 'Suspendidas', tone: 'danger' },
    { state: 'ENDED', label: 'Terminadas', tone: 'neutral' },
];

export const isReportPreset = (value: string | null): value is ReportPreset => PRESET_OPTIONS.some((option) => option.value === value);

const LIMA_TIME_ZONE = 'America/Lima';

// Fecha de hoy en Lima como AAAA-MM-DD.
export const todayInLima = (): string => new Intl.DateTimeFormat('en-CA', { timeZone: LIMA_TIME_ZONE }).format(new Date());

const shiftMonthStart = (today: string, months: number): string => {
    const [year, month] = today.split('-').map(Number);
    return new Date(Date.UTC(year, month - 1 + months, 1)).toISOString().slice(0, 10);
};

// Rango [from, to] de un atajo, hasta hoy inclusive.
export const resolvePresetRange = (preset: Exclude<ReportPreset, 'custom'>, today: string): { from: string; to: string } => {
    const starts: Record<Exclude<ReportPreset, 'custom'>, string> = {
        this_month: shiftMonthStart(today, 0),
        last_3_months: shiftMonthStart(today, -2),
        last_6_months: shiftMonthStart(today, -5),
        last_12_months: shiftMonthStart(today, -11),
        this_year: `${today.slice(0, 4)}-01-01`,
    };
    return { from: starts[preset], to: today };
};

// "2026-12" → "dic. 2026"; "2026-12-07" → "7 dic.".
export const formatPeriodLabel = (period: string): string => {
    const isMonth = period.length === 7;
    const date = new Date(`${isMonth ? `${period}-01` : period}T00:00:00Z`);
    const options: Intl.DateTimeFormatOptions = isMonth
        ? { month: 'short', year: 'numeric', timeZone: 'UTC' }
        : { day: 'numeric', month: 'short', timeZone: 'UTC' };
    return new Intl.DateTimeFormat('es-PE', options).format(date);
};

const compactMoneyFormat = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN', notation: 'compact', maximumFractionDigits: 1 });
export const formatCompactMoney = (amount: number): string => compactMoneyFormat.format(amount);

// Descarga un archivo generado en memoria.
export const downloadBlob = (blob: Blob, fileName: string) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(url);
};
