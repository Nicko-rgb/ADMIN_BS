import { useState } from 'react';
import type { ChangeEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { handleApiError } from '../../../shared/utils/errorHandler';
import toast from '../../../shared/utils/toast';
import { usePermission } from '../../../shared/hooks/usePermission';
import { useSessionStore } from '../../../shared/store/sessionStore';
import { refreshTenantTrees } from '../../../shared/store/tenantStore';
import CompanyService from '../service/companyService';
import type { CompanyDeletionPreview, CompanyDetail } from '../interfaces/company.interface';

/**
 * Eliminar empresa: abre el modal con lo que se elimina, pide escribir el nombre y elimina.
 * Si el dueño elimina su grupo completo, cierra la sesión.
 */
export const useDeleteCompany = (company: CompanyDetail | null) => {
    const navigate = useNavigate();
    const can = usePermission();
    const user = useSessionStore((state) => state.user);
    const clearSession = useSessionStore((state) => state.clearSession);

    const [isOpen, setIsOpen] = useState(false);
    const [preview, setPreview] = useState<CompanyDeletionPreview | null>(null);
    const [confirmation, setConfirmation] = useState('');
    const [isDeleting, setIsDeleting] = useState(false);

    const isOwner = !!user && company?.owner?.publicId === user.publicId;
    const canDelete = can('system.full_access') || (can('company.delete') && isOwner);
    const isConfirmed = !!preview && preview.activeBookings === 0 && confirmation.trim() === preview.companyName.trim();

    const open = async () => {
        if (!company) return;
        setConfirmation('');
        setPreview(null);
        setIsOpen(true);
        try {
            setPreview(await CompanyService.getDeletionPreview(company.publicId));
        } catch (err) {
            toast.error(handleApiError(err));
            setIsOpen(false);
        }
    };

    const close = () => {
        if (!isDeleting) setIsOpen(false);
    };

    const handleConfirmationChange = (e: ChangeEvent<HTMLInputElement>) => setConfirmation(e.target.value);

    const confirm = async () => {
        if (!company || !isConfirmed) return;
        setIsDeleting(true);
        try {
            const { data, message } = await CompanyService.deleteCompany(company.publicId, confirmation.trim());
            toast.success(message);
            setIsOpen(false);
            if (data.isTenant && isOwner) {
                clearSession();
                navigate('/auth/login');
                return;
            }
            refreshTenantTrees();
            navigate('/companys');
        } catch (err) {
            toast.error(handleApiError(err));
        } finally {
            setIsDeleting(false);
        }
    };

    return {
        canDelete,
        isOpen,
        preview,
        confirmation,
        isConfirmed,
        isDeleting,
        open,
        close,
        handleConfirmationChange,
        confirm,
    };
};

export default useDeleteCompany;
