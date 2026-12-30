import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { handleApiError, getApiErrorStatus } from '../../../shared/utils/errorHandler';
import { hasErrors, isValidUrl, type FormErrors, trimValues } from '../../../shared/utils/forms';
import toast from '../../../shared/utils/toast';
import SucursalConfigService from '../service/sucursalConfigService';
import type { SucursalConfigFormValues, SucursalConfigPayload } from '../interfaces/sucursalConfig.interface';

export const EMPTY_SUCURSAL_CONFIG_FORM: SucursalConfigFormValues = {
    social_facebook: '',
    social_instagram: '',
    social_tiktok: '',
    social_youtube: '',
    social_whatsapp: '',
    whatsapp_message: '',
    opening_time: '',
    closing_time: '',
    min_price: '',
    accepts_deposit: false,
    min_deposit_percent: '',
    features: '',
};

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;
// El cierre admite además '24:00'; '00:00' también se usa como fin del día.
const END_TIME_PATTERN = /^(([01]\d|2[0-3]):[0-5]\d|24:00)$/;

// 'HH:mm[:ss]' → minutos para comparar apertura vs cierre.
const toMinutes = (value: string): number | null => {
    const match = value.match(TIME_PATTERN);
    if (!match) return null;
    const [hours, minutes] = value.split(':').map(Number);
    return hours * 60 + minutes;
};

// Cierre: '00:00' y '24:00' son el mismo instante (fin del día) = 1440.
const toEndMinutes = (value: string): number | null => (
    value === '00:00' || value === '24:00' ? 24 * 60 : toMinutes(value)
);

// La columna TIME del backend devuelve 'HH:mm:ss'; el input usa 'HH:mm'.
const toShortTime = (value: string | null): string => (value ? value.slice(0, 5) : '');

// El input type="time" no acepta '24:00': se muestra como '00:00' (fin del día).
const toFormClosingTime = (value: string | null): string => {
    const short = toShortTime(value);
    return short === '24:00' ? '00:00' : short;
};

const urlError = (value: string, label: string): string | undefined => {
    if (!value.trim()) return undefined;
    if (value.trim().length > 500) return `${label} no puede superar 500 caracteres`;
    return isValidUrl(value.trim()) ? undefined : `${label} debe ser una URL válida (https://...)`;
};

// Reglas espejo de sucursalConfig.schema (backend) — todo opcional; apertura y cierre van juntos
// y el cierre posterior a la apertura. Tener horario lo exige la publicación, no el guardado.
const validateConfigForm = (form: SucursalConfigFormValues): FormErrors<SucursalConfigFormValues> => {
    const errors: FormErrors<SucursalConfigFormValues> = {};
    const opening = form.opening_time.trim();
    const closing = form.closing_time.trim();

    if (opening && !TIME_PATTERN.test(opening)) errors.opening_time = 'Hora no válida (HH:mm)';
    else if (!opening && closing) errors.opening_time = 'Completa también la apertura';

    if (closing && !END_TIME_PATTERN.test(closing)) errors.closing_time = 'Hora no válida (HH:mm; 00:00 = fin del día)';
    else if (opening && !closing) errors.closing_time = 'Completa también el cierre';

    if (opening && closing && !errors.opening_time && !errors.closing_time) {
        const opening = toMinutes(form.opening_time.trim())!;
        const closing = toEndMinutes(form.closing_time.trim())!;
        if (closing <= opening) errors.closing_time = 'El cierre debe ser posterior a la apertura';
    }

    if (form.min_price.trim()) {
        const price = Number(form.min_price);
        if (!Number.isFinite(price) || price < 0) errors.min_price = 'El precio mínimo debe ser un número mayor o igual a 0';
    }

    if (form.accepts_deposit) {
        const percent = Number(form.min_deposit_percent);
        if (!form.min_deposit_percent.trim()) errors.min_deposit_percent = 'Ingresa el porcentaje mínimo de adelanto';
        else if (!Number.isInteger(percent) || percent < 1 || percent > 99) errors.min_deposit_percent = 'Ingresa un porcentaje entero entre 1 y 99';
    }

    const social = urlError(form.social_facebook, 'Facebook');
    if (social) errors.social_facebook = social;
    const instagram = urlError(form.social_instagram, 'Instagram');
    if (instagram) errors.social_instagram = instagram;
    const tiktok = urlError(form.social_tiktok, 'TikTok');
    if (tiktok) errors.social_tiktok = tiktok;
    const youtube = urlError(form.social_youtube, 'YouTube');
    if (youtube) errors.social_youtube = youtube;

    if (form.social_whatsapp.trim() && !/^\d{7,15}$/.test(form.social_whatsapp.trim())) {
        errors.social_whatsapp = 'Solo dígitos, entre 7 y 15 (ej: 51987654321)';
    }

    if (form.whatsapp_message.trim().length > 300) errors.whatsapp_message = 'El mensaje no puede superar 300 caracteres';
    if (form.features.trim().length > 2000) errors.features = 'Las características no pueden superar 2000 caracteres';

    return errors;
};

interface UseSucursalConfigArgs {
    sucursalPublicId: string;
    onClose: () => void;
    // Se llama tras guardar con éxito — la página recarga sucursal+config para reflejar cambios.
    onSaved?: () => void;
}

/**
 * Configuración de una sucursal en modal — registro si todavía no tiene (GET 404),
 * edición si ya existe (precarga). El fetch vive acá para no recargar la página.
 * Al guardar hace PUT upsert y cierra; la página no necesita recargarse porque
 * no muestra la config.
 */
export const useSucursalConfig = ({ sucursalPublicId, onClose, onSaved }: UseSucursalConfigArgs) => {
    const [form, setForm] = useState<SucursalConfigFormValues>({ ...EMPTY_SUCURSAL_CONFIG_FORM });
    const [isLoadingDetail, setIsLoadingDetail] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [hasConfig, setHasConfig] = useState(false);

    // Los errores por campo recién se pintan cuando se intenta guardar incompleto.
    const [showErrors, setShowErrors] = useState(false);

    useEffect(() => {
        let active = true;
        SucursalConfigService.get(sucursalPublicId)
            .then((detail) => {
                if (!active) return;
                setHasConfig(true);
                setForm({
                    social_facebook: detail.socialFacebook ?? '',
                    social_instagram: detail.socialInstagram ?? '',
                    social_tiktok: detail.socialTiktok ?? '',
                    social_youtube: detail.socialYoutube ?? '',
                    social_whatsapp: detail.socialWhatsapp ?? '',
                    whatsapp_message: detail.whatsappMessage ?? '',
                    opening_time: toShortTime(detail.openingTime),
                    closing_time: toFormClosingTime(detail.closingTime),
                    min_price: detail.minPrice ?? '',
                    accepts_deposit: detail.minDepositPercent != null,
                    min_deposit_percent: detail.minDepositPercent != null ? String(detail.minDepositPercent) : '',
                    features: detail.features ?? '',
                });
            })
            .catch((err) => {
                if (!active) return;
                // 404 = todavía no tiene config, el modal queda en modo registro con el form vacío.
                if (getApiErrorStatus(err) === 404) return;
                toast.error(handleApiError(err));
                onClose();
            })
            .finally(() => { if (active) setIsLoadingDetail(false); });

        return () => { active = false; };
    }, [sucursalPublicId, onClose]);

    const setField = <K extends keyof SucursalConfigFormValues>(name: K) => (value: SucursalConfigFormValues[K]) => {
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const errors = validateConfigForm(form);
    const isValid = !hasErrors(errors);

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!isValid) {
            setShowErrors(true);
            toast.error('Revisa los campos marcados para continuar');
            return;
        }

        setIsSubmitting(true);
        try {
            const trimmed = trimValues(form);
            const payload: SucursalConfigPayload = {
                social_facebook: trimmed.social_facebook || null,
                social_instagram: trimmed.social_instagram || null,
                social_tiktok: trimmed.social_tiktok || null,
                social_youtube: trimmed.social_youtube || null,
                social_whatsapp: trimmed.social_whatsapp || null,
                whatsapp_message: trimmed.whatsapp_message || null,
                opening_time: trimmed.opening_time || null,
                closing_time: trimmed.closing_time || null,
                min_price: trimmed.min_price ? Number(trimmed.min_price) : null,
                min_deposit_percent: form.accepts_deposit ? Number(trimmed.min_deposit_percent) : null,
                features: trimmed.features || null,
            };

            const result = await SucursalConfigService.save(sucursalPublicId, payload);
            toast.success(result.message);
            onSaved?.();
            onClose();
        } catch (err) {
            toast.error(handleApiError(err));
        } finally {
            setIsSubmitting(false);
        }
    };

    return {
        form, setField, errors: showErrors ? errors : {}, allErrors: errors,
        isLoadingDetail, isSubmitting, isEditMode: hasConfig, handleSubmit,
    };
};

export default useSucursalConfig;
