import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { handleApiError } from '../../../shared/utils/errorHandler';
import { trimValues } from '../../../shared/utils/forms';
import toast from '../../../shared/utils/toast';
import SucursalService from '../service/sucursalService';
import { EMPTY_SUCURSAL_FORM, SUCURSAL_REQUIRED_FIELDS, sucursalExtraRules } from '../utils/tenantForm';
import useTenantForm from './useTenantForm';
import type { SucursalPayload } from '../interfaces/sucursal.interface';
import { refreshTenantTrees } from '../../../shared/store/tenantStore';

// Valor del input al payload — descarta lo que no sea un número real, como un `-` suelto.
const toNumberOrNull = (value: string): number | null => (
    value.trim() && Number.isFinite(Number(value)) ? Number(value) : null
);

interface UseSucursalFormArgs {
    // Empresa bajo la que se registra la sucursal nueva.
    companyPublicId?: string;
    // Sucursal a editar; null en alta.
    sucursalPublicId: string | null;
    onClose: () => void;
    onSaved: () => void;
}

/**
 * Modal de sucursal — alta cuando `sucursalPublicId` es null, edición cuando trae uno: en ese
 * caso busca el detalle al montar y precarga el form. El estado y la cascada de ubigeo viven en
 * useTenantForm; acá queda solo el fetch del detalle y el guardado.
 */
export const useSucursalForm = ({ companyPublicId, sucursalPublicId, onClose, onSaved }: UseSucursalFormArgs) => {
    const { form, setField, preload, errors, isValid, ...ubigeo } = useTenantForm(EMPTY_SUCURSAL_FORM, SUCURSAL_REQUIRED_FIELDS, sucursalExtraRules);

    const isEditMode = sucursalPublicId !== null;
    const [isLoadingDetail, setIsLoadingDetail] = useState(isEditMode);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Los errores por campo recién se pintan cuando se intenta guardar con el form incompleto.
    const [showErrors, setShowErrors] = useState(false);

    useEffect(() => {
        if (!sucursalPublicId) return;

        let active = true;
        SucursalService.getByPublicId(sucursalPublicId)
            .then((detail) => {
                if (!active) return;
                preload({
                    name: detail.name,
                    address: detail.address,
                    country_id: detail.country?.id ?? 0,
                    ubigeo_id: detail.ubigeo?.id ?? 0,
                    phone_cell: detail.phoneCell,
                    phone: detail.phone ?? '',
                    latitude: detail.latitude ?? '',
                    longitude: detail.longitude ?? '',
                    description: detail.description ?? '',
                    website: detail.website ?? '',
                }, {
                    departmentId: detail.ubigeo?.departmentId ?? 0,
                    provinceId: detail.ubigeo?.provinceId ?? 0,
                });
            })
            .catch((err) => {
                if (!active) return;
                toast.error(handleApiError(err));
                onClose();
            })
            .finally(() => { if (active) setIsLoadingDetail(false); });

        return () => { active = false; };
    }, [sucursalPublicId, preload, onClose]);

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!companyPublicId) return;

        if (!isValid) {
            setShowErrors(true);
            toast.error('Completa los campos obligatorios para continuar');
            return;
        }
        toast.loading('Registrando...')

        setIsSubmitting(true);
        try {
            const trimmed = trimValues(form);
            const payload: SucursalPayload = {
                name: trimmed.name,
                address: trimmed.address,
                country_id: trimmed.country_id,
                ubigeo_id: trimmed.ubigeo_id,
                phone_cell: trimmed.phone_cell,
                phone: trimmed.phone || null,
                latitude: toNumberOrNull(trimmed.latitude),
                longitude: toNumberOrNull(trimmed.longitude),
                description: trimmed.description || null,
                website: trimmed.website || null,
            };

            const result = sucursalPublicId
                ? await SucursalService.update(sucursalPublicId, payload)
                : await SucursalService.register(companyPublicId, payload);

            toast.success(result.message);
            refreshTenantTrees();
            onSaved();
            onClose();
        } catch (err) {
            toast.error(handleApiError(err));
        } finally {
            setIsSubmitting(false);
        }
    };

    return {
        ...ubigeo,
        isEditMode, isLoadingDetail, isSubmitting,
        form, setField, errors: showErrors ? errors : {},
        handleSubmit,
    };
};

export default useSucursalForm;
