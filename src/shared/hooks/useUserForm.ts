import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import ManageUserService from '../service/manageUserService';
import ContextService from '../service/contextService';
import { handleApiError } from '../utils/errorHandler';
import { hasErrors } from '../utils/formErrors';
import toast from '../utils/toast';
import { isManagedRole } from '../utils/userConstants';
import {
    assignmentsFromTree, createEmptyUserForm, showsAssignment, toProfilePayload, toUserPayload, userFormFromDetail, validateUserForm,
} from '../utils/userForm';
import type { CompanyContextData } from '../interfaces/session.interface';
import type { ManagedRole, UserFormManageProps, UserFormValues } from '../interfaces/user.interface';

/**
 * Estado del modal global de usuario: carga el usuario (edit/self) y el árbol del tenant en
 * paralelo, valida y guarda — alta y edición por /users/manage/:role; el propio perfil por
 * /users/me, y si es el dueño del tenant también sus asignaciones.
 */
export const useUserForm = ({ mode, role, publicId, tenantId, onClose, onSaved }: UserFormManageProps) => {
    const [values, setValues] = useState<UserFormValues | null>(null);
    const [currentRole, setCurrentRole] = useState<ManagedRole>(role);
    const [tree, setTree] = useState<CompanyContextData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showErrors, setShowErrors] = useState(false);

    useEffect(() => {
        let active = true;

        const load = async () => {
            try {
                const [contextTree, managed, own] = await Promise.all([
                    tenantId ? ContextService.getContext(tenantId) : null,
                    mode === 'edit' && publicId ? ManageUserService.getById(role, publicId) : null,
                    mode === 'self' ? ManageUserService.getOwnProfile() : null,
                ]);
                if (!active) return;

                const detail = managed ?? own;
                const detailRole = detail && isManagedRole(detail.role) ? detail.role : role;
                const assignments = managed ? managed.assignments : assignmentsFromTree(contextTree);
                setTree(contextTree);
                setCurrentRole(detailRole);
                setValues(detail ? userFormFromDetail(detailRole, detail, assignments) : createEmptyUserForm(role));
            } catch (err) {
                if (active) setLoadError(handleApiError(err));
            } finally {
                if (active) setIsLoading(false);
            }
        };

        void load();
        return () => { active = false; };
    }, [mode, role, publicId, tenantId]);

    // En alta el rol lo elige el formulario; en edición y perfil, el rol actual del usuario.
    const formRole = mode === 'register' && values ? values.role : currentRole;
    const withAssignment = showsAssignment(formRole, mode, tree);
    const errors = values ? validateUserForm(formRole, mode, values, withAssignment) : {};

    const setField = <K extends keyof UserFormValues>(field: K, value: UserFormValues[K]) => {
        setValues((prev) => (prev ? { ...prev, [field]: value } : prev));
    };

    const save = async (form: UserFormValues): Promise<string> => {
        if (mode === 'register') {
            return (await ManageUserService.create(form.role, toUserPayload(form.role, 'register', form, withAssignment))).message;
        }
        if (mode === 'edit') {
            return (await ManageUserService.update(currentRole, publicId!, toUserPayload(currentRole, 'edit', form, withAssignment))).message;
        }
        const result = await ManageUserService.updateOwnProfile(toProfilePayload(form));
        if (withAssignment) await ManageUserService.updateOwnAssignments({ companies: form.companies, sucursales: form.sucursales });
        return result.message;
    };

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!values) return;

        if (hasErrors(errors)) {
            setShowErrors(true);
            toast.error('Completa los campos obligatorios para continuar');
            return;
        }

        setIsSubmitting(true);
        try {
            toast.success(await save(values));
            onSaved();
            onClose();
        } catch (err) {
            toast.error(handleApiError(err));
        } finally {
            setIsSubmitting(false);
        }
    };

    return { values, formRole, tree, errors: showErrors ? errors : {}, isLoading, loadError, isSubmitting, setField, handleSubmit };
};

export default useUserForm;
