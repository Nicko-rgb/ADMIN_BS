import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
    BadgePercent, Banknote, Cake, CalendarDays, CircleCheck, Clock,
    Gift, Megaphone, Pencil, Plus, Repeat2, Save, Search,
    SlidersHorizontal, Sparkles, TicketPercent, Trash2, Wallet, X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import {
    Button, CheckboxField, Dialog, EmptyScreen, FormActions, FormRow, FormSection,
    InputField, Modal, SelectField, Tabs, TextAreaField, ToggleField,
} from '../../../shared/components';
import { usePageHeader } from '../../../shared/store/headerStore';
import { useSessionStore } from '../../../shared/store/sessionStore';
import { useTenantTree } from '../../../shared/hooks/useTenantTree';
import { formatDateText } from '../../../shared/utils/formatDate';
import toast from '../../../shared/utils/toast';
import '../styles/Promociones.css';

// ──────────────────────────────────────────────
// Modelo (mock del backend)
// ──────────────────────────────────────────────

type PromotionType = 'PERCENT' | 'FIXED' | 'BIRTHDAY' | 'LOYALTY';
type PromotionStatus = 'ACTIVE' | 'INACTIVE';
type Day = 'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY' | 'FRIDAY' | 'SATURDAY' | 'SUNDAY';
type FilterKey = 'all' | PromotionStatus | PromotionType;

interface Promotion {
    id: string;
    name: string;
    code: string | null;
    description: string;
    type: PromotionType;
    value: number;
    maxDiscount: number | null;
    minAmount: number | null;
    validFrom: string | null;
    validTo: string | null;
    daysOfWeek: Day[];
    timeFrom: string | null;
    timeTo: string | null;
    birthdayWindowDays: number | null;
    everyNBookings: number | null;
    firstBookingOnly: boolean;
    maxUsesTotal: number | null;
    maxUsesPerUser: number | null;
    stackable: boolean;
    priority: number;
    status: PromotionStatus;
    usedCount: number;
    savings: number;
}

interface PromotionDraft {
    name: string;
    code: string;
    description: string;
    type: PromotionType;
    value: string;
    maxDiscount: string;
    minAmount: string;
    validFrom: string;
    validTo: string;
    daysOfWeek: Day[];
    timeFrom: string;
    timeTo: string;
    birthdayWindowDays: string;
    everyNBookings: string;
    firstBookingOnly: boolean;
    maxUsesTotal: string;
    maxUsesPerUser: string;
    stackable: boolean;
    priority: string;
    status: PromotionStatus;
}

const DAYS: { value: Day; label: string; short: string }[] = [
    { value: 'MONDAY', label: 'Lunes', short: 'Lun' },
    { value: 'TUESDAY', label: 'Martes', short: 'Mar' },
    { value: 'WEDNESDAY', label: 'Miércoles', short: 'Mié' },
    { value: 'THURSDAY', label: 'Jueves', short: 'Jue' },
    { value: 'FRIDAY', label: 'Viernes', short: 'Vie' },
    { value: 'SATURDAY', label: 'Sábado', short: 'Sáb' },
    { value: 'SUNDAY', label: 'Domingo', short: 'Dom' },
];

const ALL_DAYS = DAYS.map((day) => day.value);

const TYPE_META: Record<PromotionType, { label: string; icon: LucideIcon; tone: string }> = {
    PERCENT: { label: 'Porcentaje', icon: BadgePercent, tone: 'percent' },
    FIXED: { label: 'Monto fijo', icon: Banknote, tone: 'fixed' },
    BIRTHDAY: { label: 'Cumpleaños', icon: Cake, tone: 'birthday' },
    LOYALTY: { label: 'Fidelidad', icon: Repeat2, tone: 'loyalty' },
};

const TYPE_OPTIONS = (Object.entries(TYPE_META) as [PromotionType, (typeof TYPE_META)[PromotionType]][])
    .map(([value, meta]) => ({ value, label: meta.label }));

const INITIAL_PROMOTIONS: Promotion[] = [
    {
        id: 'promo-1',
        name: 'Cumpleaños feliz',
        code: 'CUMPLE20',
        description: '20% de descuento durante la semana de tu cumpleaños.',
        type: 'BIRTHDAY',
        value: 20,
        maxDiscount: 40,
        minAmount: null,
        validFrom: null,
        validTo: null,
        daysOfWeek: ALL_DAYS,
        timeFrom: null,
        timeTo: null,
        birthdayWindowDays: 3,
        everyNBookings: null,
        firstBookingOnly: false,
        maxUsesTotal: null,
        maxUsesPerUser: 1,
        stackable: false,
        priority: 10,
        status: 'ACTIVE',
        usedCount: 34,
        savings: 860,
    },
    {
        id: 'promo-2',
        name: 'Cliente frecuente',
        code: 'FIEL15',
        description: 'Cada 10 reservas completadas, 15% en tu siguiente reserva.',
        type: 'LOYALTY',
        value: 15,
        maxDiscount: 30,
        minAmount: null,
        validFrom: null,
        validTo: null,
        daysOfWeek: ALL_DAYS,
        timeFrom: null,
        timeTo: null,
        birthdayWindowDays: null,
        everyNBookings: 10,
        firstBookingOnly: false,
        maxUsesTotal: null,
        maxUsesPerUser: null,
        stackable: false,
        priority: 8,
        status: 'ACTIVE',
        usedCount: 58,
        savings: 1240,
    },
    {
        id: 'promo-3',
        name: 'Temporada baja',
        code: 'TARDE25',
        description: '25% en reservas de lunes a jueves por la tarde.',
        type: 'PERCENT',
        value: 25,
        maxDiscount: 50,
        minAmount: 40,
        validFrom: '2026-11-01',
        validTo: '2026-12-15',
        daysOfWeek: ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY'],
        timeFrom: '14:00',
        timeTo: '18:00',
        birthdayWindowDays: null,
        everyNBookings: null,
        firstBookingOnly: false,
        maxUsesTotal: 200,
        maxUsesPerUser: 3,
        stackable: true,
        priority: 5,
        status: 'ACTIVE',
        usedCount: 72,
        savings: 980,
    },
    {
        id: 'promo-4',
        name: 'Bienvenida',
        code: 'NUEVO10',
        description: 'S/ 10 de descuento en la primera reserva del cliente.',
        type: 'FIXED',
        value: 10,
        maxDiscount: null,
        minAmount: 35,
        validFrom: null,
        validTo: null,
        daysOfWeek: ALL_DAYS,
        timeFrom: null,
        timeTo: null,
        birthdayWindowDays: null,
        everyNBookings: null,
        firstBookingOnly: true,
        maxUsesTotal: null,
        maxUsesPerUser: 1,
        stackable: false,
        priority: 3,
        status: 'ACTIVE',
        usedCount: 21,
        savings: 210,
    },
    {
        id: 'promo-5',
        name: 'Black Friday',
        code: 'BLACK30',
        description: '30% de descuento durante el fin de semana de ofertas.',
        type: 'PERCENT',
        value: 30,
        maxDiscount: 60,
        minAmount: null,
        validFrom: '2026-11-27',
        validTo: '2026-11-30',
        daysOfWeek: ALL_DAYS,
        timeFrom: null,
        timeTo: null,
        birthdayWindowDays: null,
        everyNBookings: null,
        firstBookingOnly: false,
        maxUsesTotal: 150,
        maxUsesPerUser: 1,
        stackable: false,
        priority: 12,
        status: 'INACTIVE',
        usedCount: 112,
        savings: 1680,
    },
];

// ──────────────────────────────────────────────
// Helpers
// ──────────────────────────────────────────────

const formatMoney = (value: number) => `S/ ${value.toFixed(2)}`;

const formatDiscount = (promo: Promotion) =>
    promo.type === 'FIXED' ? formatMoney(promo.value) : `${promo.value}%`;

const discountHint = (promo: Promotion) => {
    if (promo.maxDiscount) return `tope ${formatMoney(promo.maxDiscount)}`;
    if (promo.minAmount) return `compra mínima ${formatMoney(promo.minAmount)}`;
    return promo.type === 'FIXED' ? 'descuento directo' : 'sin tope';
};

const formatValidity = (promo: Promotion) => {
    if (!promo.validFrom && !promo.validTo) return 'Sin fecha de fin';
    if (promo.validFrom && promo.validTo) return `${formatDateText(promo.validFrom)} – ${formatDateText(promo.validTo)}`;
    if (promo.validFrom) return `Desde ${formatDateText(promo.validFrom)}`;
    return `Hasta ${formatDateText(promo.validTo)}`;
};

const formatDays = (days: Day[]) => {
    if (days.length === 0 || days.length === 7) return 'Todos los días';
    if (days.length === 5 && !days.includes('SATURDAY') && !days.includes('SUNDAY')) return 'Lun – Vie';
    return days.map((day) => DAYS.find((item) => item.value === day)?.short).join(' · ');
};

const formatSchedule = (promo: Promotion) => {
    const days = formatDays(promo.daysOfWeek);
    if (!promo.timeFrom || !promo.timeTo) return days;
    return `${days} · ${promo.timeFrom}–${promo.timeTo}`;
};

const toDraft = (promo: Promotion | null): PromotionDraft => ({
    name: promo?.name ?? '',
    code: promo?.code ?? '',
    description: promo?.description ?? '',
    type: promo?.type ?? 'PERCENT',
    value: promo ? String(promo.value) : '',
    maxDiscount: promo?.maxDiscount ? String(promo.maxDiscount) : '',
    minAmount: promo?.minAmount ? String(promo.minAmount) : '',
    validFrom: promo?.validFrom ?? '',
    validTo: promo?.validTo ?? '',
    daysOfWeek: promo?.daysOfWeek ?? ALL_DAYS,
    timeFrom: promo?.timeFrom ?? '',
    timeTo: promo?.timeTo ?? '',
    birthdayWindowDays: promo?.birthdayWindowDays ? String(promo.birthdayWindowDays) : '3',
    everyNBookings: promo?.everyNBookings ? String(promo.everyNBookings) : '10',
    firstBookingOnly: promo?.firstBookingOnly ?? false,
    maxUsesTotal: promo?.maxUsesTotal ? String(promo.maxUsesTotal) : '',
    maxUsesPerUser: promo?.maxUsesPerUser ? String(promo.maxUsesPerUser) : '',
    stackable: promo?.stackable ?? false,
    priority: promo ? String(promo.priority) : '0',
    status: promo?.status ?? 'ACTIVE',
});

const fromDraft = (draft: PromotionDraft, base: Promotion | null): Promotion => ({
    id: base?.id ?? `promo-${Date.now()}`,
    name: draft.name.trim(),
    code: draft.code.trim() ? draft.code.trim().toUpperCase() : null,
    description: draft.description.trim(),
    type: draft.type,
    value: Number(draft.value),
    maxDiscount: draft.maxDiscount ? Number(draft.maxDiscount) : null,
    minAmount: draft.minAmount ? Number(draft.minAmount) : null,
    validFrom: draft.validFrom || null,
    validTo: draft.validTo || null,
    daysOfWeek: draft.daysOfWeek,
    timeFrom: draft.timeFrom || null,
    timeTo: draft.timeTo || null,
    birthdayWindowDays: draft.type === 'BIRTHDAY' ? Number(draft.birthdayWindowDays || 0) : null,
    everyNBookings: draft.type === 'LOYALTY' ? Number(draft.everyNBookings || 0) : null,
    firstBookingOnly: draft.firstBookingOnly,
    maxUsesTotal: draft.maxUsesTotal ? Number(draft.maxUsesTotal) : null,
    maxUsesPerUser: draft.maxUsesPerUser ? Number(draft.maxUsesPerUser) : null,
    stackable: draft.stackable,
    priority: Number(draft.priority || 0),
    status: draft.status,
    usedCount: base?.usedCount ?? 0,
    savings: base?.savings ?? 0,
});

// ──────────────────────────────────────────────
// Formulario de alta / edición
// ──────────────────────────────────────────────

interface PromotionFormProps {
    promotion: Promotion | null;
    onClose: () => void;
    onSave: (promotion: Promotion) => void;
}

const PromotionForm = ({ promotion, onClose, onSave }: PromotionFormProps) => {
    const [draft, setDraft] = useState<PromotionDraft>(() => toDraft(promotion));
    const [errors, setErrors] = useState<Record<string, string>>({});

    const setField = <K extends keyof PromotionDraft>(key: K, value: PromotionDraft[K]) => {
        setDraft((prev) => ({ ...prev, [key]: value }));
        setErrors((prev) => {
            if (!prev[key]) return prev;
            const next = { ...prev };
            delete next[key];
            return next;
        });
    };

    const toggleDay = (day: Day) => {
        setField(
            'daysOfWeek',
            draft.daysOfWeek.includes(day)
                ? draft.daysOfWeek.filter((value) => value !== day)
                : [...draft.daysOfWeek, day],
        );
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const nextErrors: Record<string, string> = {};
        const value = Number(draft.value);

        if (!draft.name.trim()) nextErrors.name = 'Requerido';
        if (!draft.value || !Number.isFinite(value) || value <= 0) nextErrors.value = 'Debe ser mayor a 0';
        else if (draft.type !== 'FIXED' && value > 100) nextErrors.value = 'El porcentaje máximo es 100';
        if (draft.validFrom && draft.validTo && draft.validFrom > draft.validTo) {
            nextErrors.validTo = 'Debe ser posterior al inicio';
        }
        if (draft.type === 'LOYALTY' && (!draft.everyNBookings || Number(draft.everyNBookings) < 2)) {
            nextErrors.everyNBookings = 'Mínimo 2 reservas';
        }
        if (draft.timeFrom && draft.timeTo && draft.timeFrom >= draft.timeTo) {
            nextErrors.timeTo = 'Debe ser posterior al inicio';
        }

        if (Object.keys(nextErrors).length > 0) {
            setErrors(nextErrors);
            return;
        }

        onSave(fromDraft(draft, promotion));
    };

    const isFixed = draft.type === 'FIXED';

    return (
        <Modal
            isOpen
            onClose={onClose}
            title={promotion ? 'Editar promoción' : 'Nueva promoción'}
            description="Define cuándo se aplica el descuento, a quién y con qué límites."
            icon={Megaphone}
            size="lg"
        >
            <form className="promotions_form" onSubmit={handleSubmit} noValidate>
                <FormSection title="Información general" icon={TicketPercent}>
                    <FormRow>
                        <InputField
                            name="name"
                            label="Nombre de la promoción"
                            value={draft.name}
                            onChange={(e) => setField('name', e.target.value)}
                            placeholder="Ej. Cumpleaños feliz"
                            required
                            error={errors.name}
                        />
                        <InputField
                            name="code"
                            label="Código (opcional)"
                            value={draft.code}
                            onChange={(e) => setField('code', e.target.value)}
                            placeholder="CUMPLE20"
                            mayus
                            error={errors.code}
                        />
                    </FormRow>
                    <TextAreaField
                        name="description"
                        label="Descripción"
                        value={draft.description}
                        onChange={(e) => setField('description', e.target.value)}
                        placeholder="Contale al cliente cuándo y cómo se aplica el beneficio."
                        rows={3}
                    />
                    <FormRow>
                        <SelectField
                            label="Tipo de promoción"
                            name="type"
                            value={draft.type}
                            options={TYPE_OPTIONS}
                            onChange={(e) => setField('type', e.target.value as PromotionType)}
                            required
                        />
                        <ToggleField
                            name="status"
                            label={draft.status === 'ACTIVE' ? 'Activa' : 'Inactiva'}
                            checked={draft.status === 'ACTIVE'}
                            onChange={(e) => setField('status', e.target.checked ? 'ACTIVE' : 'INACTIVE')}
                        />
                    </FormRow>
                </FormSection>

                <FormSection title="Descuento" icon={BadgePercent}>
                    <FormRow>
                        <InputField
                            name="value"
                            label={isFixed ? 'Monto (S/)' : 'Porcentaje (%)'}
                            numberOnly
                            value={draft.value}
                            onChange={(e) => setField('value', e.target.value)}
                            placeholder={isFixed ? '15.00' : '20'}
                            required
                            error={errors.value}
                        />
                        <InputField
                            name="maxDiscount"
                            label="Tope del descuento (S/, opcional)"
                            numberOnly
                            value={draft.maxDiscount}
                            onChange={(e) => setField('maxDiscount', e.target.value)}
                            placeholder="30.00"
                        />
                    </FormRow>
                    <FormRow>
                        <InputField
                            name="minAmount"
                            label="Compra mínima (S/, opcional)"
                            numberOnly
                            value={draft.minAmount}
                            onChange={(e) => setField('minAmount', e.target.value)}
                            placeholder="0.00"
                        />
                    </FormRow>
                    <p className="form_hint">
                        El descuento se calcula sobre el precio de la reserva y nunca puede dejarla en negativo.
                    </p>
                </FormSection>

                <FormSection title="Vigencia y disponibilidad" icon={CalendarDays}>
                    <FormRow>
                        <InputField
                            name="validFrom"
                            label="Desde"
                            type="date"
                            value={draft.validFrom}
                            onChange={(e) => setField('validFrom', e.target.value)}
                        />
                        <InputField
                            name="validTo"
                            label="Hasta"
                            type="date"
                            value={draft.validTo}
                            onChange={(e) => setField('validTo', e.target.value)}
                            error={errors.validTo}
                        />
                    </FormRow>

                    <div className="days_field">
                        <span className="field_label">Días de la semana</span>
                        <div className="days_grid">
                            {DAYS.map((day) => (
                                <CheckboxField
                                    key={day.value}
                                    name={`day_${day.value}`}
                                    label={day.label}
                                    checked={draft.daysOfWeek.includes(day.value)}
                                    onChange={() => toggleDay(day.value)}
                                />
                            ))}
                        </div>
                        <p className="form_hint">Sin días seleccionados se aplica todos los días.</p>
                    </div>

                    <FormRow>
                        <InputField
                            name="timeFrom"
                            label="Desde la hora (opcional)"
                            type="time"
                            value={draft.timeFrom}
                            onChange={(e) => setField('timeFrom', e.target.value)}
                        />
                        <InputField
                            name="timeTo"
                            label="Hasta la hora (opcional)"
                            type="time"
                            value={draft.timeTo}
                            onChange={(e) => setField('timeTo', e.target.value)}
                            error={errors.timeTo}
                        />
                    </FormRow>
                </FormSection>

                {draft.type === 'BIRTHDAY' && (
                    <FormSection title="Regla de cumpleaños" icon={Cake}>
                        <FormRow>
                            <InputField
                                name="birthdayWindowDays"
                                label="Días antes y después del cumpleaños"
                                numberOnly="integer"
                                value={draft.birthdayWindowDays}
                                onChange={(e) => setField('birthdayWindowDays', e.target.value)}
                                placeholder="3"
                            />
                        </FormRow>
                        <div className="rule_callout">
                            <Cake size={16} />
                            <p>Se aplica una vez al año. El cliente debe tener su fecha de nacimiento registrada.</p>
                        </div>
                    </FormSection>
                )}

                {draft.type === 'LOYALTY' && (
                    <FormSection title="Regla de fidelidad" icon={Repeat2}>
                        <FormRow>
                            <InputField
                                name="everyNBookings"
                                label="Cada cuántas reservas se otorga"
                                numberOnly="integer"
                                value={draft.everyNBookings}
                                onChange={(e) => setField('everyNBookings', e.target.value)}
                                placeholder="10"
                                error={errors.everyNBookings}
                            />
                        </FormRow>
                        <div className="rule_callout">
                            <Repeat2 size={16} />
                            <p>Se cuentan las reservas completadas y pagadas del cliente dentro de la sucursal.</p>
                        </div>
                    </FormSection>
                )}

                <FormSection title="Límites y combinación" icon={SlidersHorizontal}>
                    <FormRow>
                        <InputField
                            name="maxUsesTotal"
                            label="Usos totales (opcional)"
                            numberOnly="integer"
                            value={draft.maxUsesTotal}
                            onChange={(e) => setField('maxUsesTotal', e.target.value)}
                            placeholder="Ilimitado"
                        />
                        <InputField
                            name="maxUsesPerUser"
                            label="Usos por cliente (opcional)"
                            numberOnly="integer"
                            value={draft.maxUsesPerUser}
                            onChange={(e) => setField('maxUsesPerUser', e.target.value)}
                            placeholder="Ilimitado"
                        />
                    </FormRow>
                    <FormRow>
                        <InputField
                            name="priority"
                            label="Prioridad"
                            numberOnly="integer"
                            value={draft.priority}
                            onChange={(e) => setField('priority', e.target.value)}
                            placeholder="0"
                        />
                        <ToggleField
                            name="stackable"
                            label="Combinable con otras promociones"
                            checked={draft.stackable}
                            onChange={(e) => setField('stackable', e.target.checked)}
                        />
                    </FormRow>
                    <CheckboxField
                        name="firstBookingOnly"
                        label="Solo para la primera reserva del cliente"
                        checked={draft.firstBookingOnly}
                        onChange={(e) => setField('firstBookingOnly', e.target.checked)}
                    />
                </FormSection>

                <FormActions>
                    <Button text="Cancelar" icon={X} size="lg" color="secondary" type="button" onClick={onClose} />
                    <Button
                        text={promotion ? 'Guardar cambios' : 'Crear promoción'}
                        icon={Save}
                        size="lg"
                        type="submit"
                    />
                </FormActions>
            </form>
        </Modal>
    );
};

// ──────────────────────────────────────────────
// Página
// ──────────────────────────────────────────────

const Promociones = () => {
    const [params] = useSearchParams();
    const branchPublicId = params.get('branch');
    const tenantId = useSessionStore((state) => state.user?.tenantId);
    const { companies } = useTenantTree(tenantId);
    const company = companies.find((item) => item.sucursales.some((branch) => branch.publicId === branchPublicId));
    const branch = company?.sucursales.find((item) => item.publicId === branchPublicId);

    const [promotions, setPromotions] = useState<Promotion[]>(INITIAL_PROMOTIONS);
    const [query, setQuery] = useState('');
    const [filter, setFilter] = useState<FilterKey>('all');
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editing, setEditing] = useState<Promotion | null>(null);
    const [promoToDelete, setPromoToDelete] = useState<Promotion | null>(null);

    usePageHeader({
        title: 'Promociones',
        subtitle: branch ? `Descuentos y beneficios de ${branch.name}` : 'Descuentos y beneficios para tus reservas',
        icon: Megaphone,
        documentTitle: 'Promociones',
        breadcrumbs: [
            { label: 'Empresas', path: '/companys' },
            ...(company ? [{ label: company.name, path: `/company/${company.publicId}` }] : []),
            ...(branch ? [{ label: branch.name, path: `/company/sucursal/${branch.publicId}` }] : []),
            { label: 'Promociones' },
        ],
    });

    const stats = useMemo(() => {
        const active = promotions.filter((promo) => promo.status === 'ACTIVE').length;
        const uses = promotions.reduce((sum, promo) => sum + promo.usedCount, 0);
        const percentPromos = promotions.filter((promo) => promo.type !== 'FIXED');
        const average = percentPromos.length
            ? Math.round(percentPromos.reduce((sum, promo) => sum + promo.value, 0) / percentPromos.length)
            : 0;
        const savings = promotions.reduce((sum, promo) => sum + promo.savings, 0);

        return { active, uses, average, savings };
    }, [promotions]);

    const visiblePromotions = useMemo(() => {
        const search = query.trim().toLowerCase();

        return promotions.filter((promo) => {
            const matchesQuery = !search
                || promo.name.toLowerCase().includes(search)
                || (promo.code ?? '').toLowerCase().includes(search);
            const matchesFilter = filter === 'all'
                || (filter === 'ACTIVE' || filter === 'INACTIVE' ? promo.status === filter : promo.type === filter);

            return matchesQuery && matchesFilter;
        });
    }, [promotions, query, filter]);

    const openCreate = () => {
        setEditing(null);
        setIsFormOpen(true);
    };

    const openEdit = (promotion: Promotion) => {
        setEditing(promotion);
        setIsFormOpen(true);
    };

    const handleSave = (promotion: Promotion) => {
        setPromotions((prev) => (
            editing
                ? prev.map((item) => (item.id === promotion.id ? promotion : item))
                : [promotion, ...prev]
        ));
        toast.success(editing ? 'Promoción actualizada' : 'Promoción creada');
        setIsFormOpen(false);
        setEditing(null);
    };

    const toggleStatus = (id: string) => {
        setPromotions((prev) => prev.map((promo) => (
            promo.id === id
                ? { ...promo, status: promo.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE' }
                : promo
        )));
    };

    const handleDelete = () => {
        if (!promoToDelete) return;

        setPromotions((prev) => prev.filter((promo) => promo.id !== promoToDelete.id));
        toast.success('Promoción eliminada');
        setPromoToDelete(null);
    };

    const statCards: { icon: LucideIcon; tone: string; label: string; value: string | number; hint: string }[] = [
        { icon: CircleCheck, tone: 'success', label: 'Promociones activas', value: stats.active, hint: `${promotions.length} en total` },
        { icon: BadgePercent, tone: 'primary', label: 'Descuento promedio', value: `${stats.average}%`, hint: 'En promociones vigentes' },
        { icon: TicketPercent, tone: 'info', label: 'Usos registrados', value: stats.uses, hint: 'En lo que va del mes' },
        { icon: Wallet, tone: 'warning', label: 'Ahorro generado', value: `S/ ${stats.savings.toLocaleString('es-PE')}`, hint: 'Descuentos aplicados' },
    ];

    return (
        <div className="promotions_page">
            <section className="promotions_stats">
                {statCards.map(({ icon: Icon, tone, label, value, hint }) => (
                    <article className="stat_card" key={label}>
                        <span className={`stat_icon ${tone}`}><Icon size={20} /></span>
                        <div className="stat_body">
                            <strong className="stat_value">{value}</strong>
                            <span className="stat_label">{label}</span>
                            <span className="stat_hint">{hint}</span>
                        </div>
                    </article>
                ))}
            </section>

            <section className="card promotions_panel">
                <header className="promotions_toolbar">
                    <div className="toolbar_heading">
                        <h2>Promociones</h2>
                        <p>Configura descuentos automáticos, cupones y beneficios de fidelidad.</p>
                    </div>
                    <div className="promotions_search">
                        <InputField
                            name="search_promotions"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Buscar por nombre o código"
                            icon={Search}
                            aria-label="Buscar promociones"
                        />
                    </div>
                    <Button text="Nueva promoción" icon={Plus} onClick={openCreate} />
                </header>

                <Tabs
                    tabs={[
                        { key: 'all', label: 'Todas', icon: Sparkles },
                        { key: 'ACTIVE', label: 'Activas', icon: CircleCheck },
                        { key: 'INACTIVE', label: 'Inactivas', icon: TicketPercent },
                        { key: 'BIRTHDAY', label: 'Cumpleaños', icon: Cake },
                        { key: 'LOYALTY', label: 'Fidelidad', icon: Repeat2 },
                    ]}
                    activeKey={filter}
                    onChange={(key) => setFilter(key as FilterKey)}
                />

                {visiblePromotions.length > 0 ? (
                    <div className="promotions_grid">
                        {visiblePromotions.map((promo) => {
                            const meta = TYPE_META[promo.type];
                            const TypeIcon = meta.icon;
                            const usagePercent = promo.maxUsesTotal
                                ? Math.min(100, Math.round((promo.usedCount / promo.maxUsesTotal) * 100))
                                : null;

                            return (
                                <article className={`promotion_card ${promo.status === 'INACTIVE' ? 'is_inactive' : ''}`} key={promo.id}>
                                    <header className="promotion_head">
                                        <span className={`promotion_type ${meta.tone}`}><TypeIcon size={18} /></span>
                                        <div className="promotion_heading">
                                            <div className="promotion_title_row">
                                                <h3>{promo.name}</h3>
                                                <span className="promotion_type_label">{meta.label}</span>
                                            </div>
                                            {promo.code && <span className="promotion_code">{promo.code}</span>}
                                        </div>
                                    </header>

                                    <p className="promotion_description">{promo.description || 'Sin descripción'}</p>

                                    <div className="promotion_value">
                                        <strong>{formatDiscount(promo)}</strong>
                                        <span>{discountHint(promo)}</span>
                                    </div>

                                    <ul className="promotion_conditions">
                                        <li><CalendarDays size={14} /> {formatValidity(promo)}</li>
                                        <li><Clock size={14} /> {formatSchedule(promo)}</li>
                                        {promo.type === 'BIRTHDAY' && (
                                            <li><Gift size={14} /> ±{promo.birthdayWindowDays ?? 0} días del cumpleaños</li>
                                        )}
                                        {promo.type === 'LOYALTY' && (
                                            <li><Repeat2 size={14} /> Cada {promo.everyNBookings ?? 0} reservas completadas</li>
                                        )}
                                        {promo.firstBookingOnly && (
                                            <li><Sparkles size={14} /> Solo primera reserva</li>
                                        )}
                                    </ul>

                                    <div className="promotion_usage">
                                        <div className="usage_meta">
                                            <span>{promo.usedCount} usos</span>
                                            <span>{promo.maxUsesTotal ? `de ${promo.maxUsesTotal}` : 'sin límite'}</span>
                                        </div>
                                        <div className="usage_bar">
                                            <span
                                                className={usagePercent === null ? 'is_unlimited' : ''}
                                                style={{ width: usagePercent === null ? '100%' : `${usagePercent}%` }}
                                            />
                                        </div>
                                    </div>

                                    <footer className="promotion_footer">
                                        <ToggleField
                                            name={`status_${promo.id}`}
                                            label={promo.status === 'ACTIVE' ? 'Activa' : 'Inactiva'}
                                            checked={promo.status === 'ACTIVE'}
                                            onChange={() => toggleStatus(promo.id)}
                                        />
                                        <div className="promotion_actions">
                                            <Button text="Editar" icon={Pencil} size="sm" color="secondary" onClick={() => openEdit(promo)} />
                                            <button
                                                type="button"
                                                className="promotion_delete"
                                                aria-label={`Eliminar ${promo.name}`}
                                                title="Eliminar promoción"
                                                onClick={() => setPromoToDelete(promo)}
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </footer>
                                </article>
                            );
                        })}
                    </div>
                ) : (
                    <EmptyScreen
                        icon={TicketPercent}
                        message={query || filter !== 'all'
                            ? 'No hay promociones que coincidan con el filtro.'
                            : 'Todavía no creaste promociones para esta sucursal.'}
                        actionText="Nueva promoción"
                        onAction={openCreate}
                    />
                )}
            </section>

            {isFormOpen && (
                <PromotionForm
                    promotion={editing}
                    onClose={() => setIsFormOpen(false)}
                    onSave={handleSave}
                />
            )}

            <Dialog
                isOpen={promoToDelete !== null}
                onClose={() => setPromoToDelete(null)}
                title="Eliminar promoción"
                description={`¿Seguro que querés eliminar "${promoToDelete?.name}"? Los descuentos ya aplicados se conservan, pero no se podrá volver a usar.`}
                variant="danger"
                primaryAction={{ label: 'Eliminar', onClick: handleDelete, icon: Trash2 }}
                secondaryAction={{ label: 'Cancelar', onClick: () => setPromoToDelete(null) }}
            />
        </div>
    );
};

export default Promociones;
