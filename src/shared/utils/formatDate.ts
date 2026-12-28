/* ── Formateo ─────────────────────────────────────────────────────────────── */

// Formatea una fecha ISO del backend a texto legible (es-ES) — '—' si no hay valor.
export const formatDate = (dateString: string | null | undefined): string => {
    if (!dateString) return '—';
    return new Date(dateString).toLocaleDateString('es-ES');
};

// Funcion para formatear una fecha ISO a texto legible (es-ES) — '—' si no hay valor.
export const formatDateText = (dateString: string | null | undefined): string => {
    if (!dateString) return 'No registrado';
    const parsed = new Date(dateString.length === 10 ? `${dateString}T12:00:00` : dateString);
    return Number.isNaN(parsed.getTime()) ? 'No registrado' : new Intl.DateTimeFormat('es-PE', { day: 'numeric', month: 'long', year: 'numeric' }).format(parsed);
};

// Fecha y hora cortas (es-PE) — '16 dic 2026, 10:30 a. m.', o '—' si no hay valor.
export const formatDateTime = (dateString: string | null | undefined): string =>
    dateString ? new Intl.DateTimeFormat('es-PE', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(dateString)) : '—';

// Formatea una fecha a 'mes año' con inicial mayúscula (es-ES) — 'Noviembre 2026'.
export const formatMonthYear = (date: Date): string => {
    const label = date.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
    return label.charAt(0).toUpperCase() + label.slice(1);
};

// Formatea una fecha a día y mes corto (es-ES) — '6 nov'.
export const formatShortDate = (date: Date): string =>
    date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });

// Día de la semana corto, día y mes corto con inicial mayúscula (es-ES) — 'Vie, 6 nov'.
export const formatWeekdayDate = (date: Date): string => {
    const label = date.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' });
    return label.charAt(0).toUpperCase() + label.slice(1);
};

// Formatea una fecha a texto largo (es-ES) — 'viernes, 6 de noviembre de 2026'.
export const formatLongDate = (date: Date): string =>
    date.toLocaleDateString('es-ES', {
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    });


    
/* ── Cálculo ──────────────────────────────────────────────────────────────── */

export const startOfDay = (date: Date): Date =>
    new Date(date.getFullYear(), date.getMonth(), date.getDate());

export const addDays = (date: Date, days: number): Date => {
    const next = new Date(date);
    next.setDate(next.getDate() + days);
    return next;
};

export const addMonths = (date: Date, months: number): Date =>
    new Date(date.getFullYear(), date.getMonth() + months, 1);

/** Lunes como primer día de la semana. */
export const startOfWeek = (date: Date): Date => {
    const base = startOfDay(date);
    return addDays(base, -((base.getDay() + 6) % 7));
};

export const startOfMonth = (date: Date): Date =>
    new Date(date.getFullYear(), date.getMonth(), 1);

/** Clave estable de la fecha en formato `YYYY-MM-DD`. */
export const dateKey = (date: Date): string => {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${date.getFullYear()}-${month}-${day}`;
};


/* ── Hora ─────────────────────────────────────────────────────────────────── */

/** 'HH:mm' → minutos desde medianoche. */
export const toMinutes = (time: string): number => {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
};

/** Cierre a medianoche: '00:00' y '24:00' son el mismo instante (fin del día). */
export const toClosingMinutes = (time: string): number =>
    (time.slice(0, 5) === '00:00' ? 1440 : toMinutes(time));

/** Minutos desde medianoche → etiqueta 'HH:mm'. */
export const formatMinutes = (minutes: number): string =>
    `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

// Fecha 'YYYY-MM-DD' con día de la semana y mes corto (es-PE) — 'Lunes 21 de dic. 2026'.
export const formatWeekdayMediumDate = (dateString: string): string => {
    const parts = new Intl.DateTimeFormat('es-PE', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' })
        .formatToParts(new Date(`${dateString.slice(0, 10)}T12:00:00`));
    const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((item) => item.type === type)?.value ?? '';
    const label = `${part('weekday')} ${part('day')} de ${part('month')} ${part('year')}`;
    return label.charAt(0).toUpperCase() + label.slice(1);
};

// Hora 'HH:mm' (o 'HH:mm:ss') en formato de 12 horas (es-PE) — '14:00' → '2:00 p. m.'.
export const formatTime12 = (time: string): string => {
    const [hours, minutes] = time.split(':').map(Number);
    return new Intl.DateTimeFormat('es-PE', { hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date(2000, 0, 1, hours, minutes));
};

// Fecha con mes corto (es-PE) — '31 dic 2026', o '—' si no hay valor.
export const formatMediumDate = (dateString: string | null | undefined): string =>
    dateString ? new Intl.DateTimeFormat('es-PE', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(dateString)) : '—';
