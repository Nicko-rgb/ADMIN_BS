import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import UsersManageService from '../service/usersManageService';
import { useSessionStore } from '../../../shared/store/sessionStore';
import { handleApiError } from '../../../shared/utils/errorHandler';
import { hasErrors } from '../../../shared/utils/formErrors';
import toast from '../../../shared/utils/toast';
import { EMPTY_PERSON_FORM, toPersonUpdatePayload, validatePersonForm } from '../../../shared/utils/personForm';
import type { Country } from '../../../shared/interfaces/catalog.interface';
import type { PersonForm } from '../../../shared/interfaces/personForm.interface';
import type { AssignableEntity, CreatableRole, UserDetail, UserForm, UserFormErrors } from '../interfaces/usersManage.interface';

const PLATFORM_SCOPE_LEVEL = 1;

const EMPTY_USER_FORM: UserForm = { ...EMPTY_PERSON_FORM, role_id: 0, entities: [] };

const toUserForm = (user: UserDetail): UserForm => ({
    first_name: user.firstName ?? '',
    last_name: user.lastName ?? '',
    date_birth: user.dateBirth ?? '',
    phone: user.phone ?? '',
    email: user.email ?? '',
    password: '',
    country_id: user.country?.id ?? 0,
    document_type: user.documentType ?? '',
    document_number: user.documentNumber ?? '',
    role_id: 0,
    entities: user.companies.flatMap((company) => [
        ...(company.assigned ? [company.publicId] : []),
        ...company.sucursales.filter((sucursal) => sucursal.assigned).map((sucursal) => sucursal.publicId),
    ]),
});

const loadEntities = (tenantId: string | null | undefined) =>
    tenantId ? UsersManageService.listAssignableEntities(tenantId) : Promise.resolve([]);

interface UseUserFormOptions {
    /** Tenant de la página (system); el resto usa el de su sesión. */
    tenantFilter?: string;
    countries: Country[];
    onSaved: () => void;
}

// Alta y edición de usuarios: rol, datos personales y asignaciones dentro del alcance.
const useUserForm = ({ tenantFilter, countries, onSaved }: UseUserFormOptions) => {
    const sessionUser = useSessionStore((state) => state.user);
    const updateSessionUser = useSessionStore((state) => state.updateUser);

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [isLoadingForm, setIsLoadingForm] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    // Usuario en edición; null cuando el formulario es de alta.
    const [editing, setEditing] = useState<UserDetail | null>(null);
    const [form, setForm] = useState<UserForm>(EMPTY_USER_FORM);
    const [errors, setErrors] = useState<UserFormErrors>({});
    const [roles, setRoles] = useState<CreatableRole[]>([]);
    const [entities, setEntities] = useState<AssignableEntity[]>([]);
    const requestId = useRef(0);

    const createTenantId = tenantFilter ?? sessionUser?.tenantId ?? null;
    const selectedRole = roles.find((role) => role.id === form.role_id);
    const isPlatformUser = (editing ? editing.roleScopeLevel : selectedRole?.scopeLevel) === PLATFORM_SCOPE_LEVEL;
    const needsEntities = editing ? Boolean(editing.tenantId) : Boolean(selectedRole) && !isPlatformUser;
    // Sin tenant en contexto solo se crean usuarios de plataforma; con tenant, solo de esa empresa.
    const roleOptions = roles
        .filter((role) => (role.scopeLevel === PLATFORM_SCOPE_LEVEL) !== Boolean(createTenantId))
        .map((role) => ({ value: role.id, label: role.label }));
    const noRolesMessage = !editing && !isLoadingForm && roleOptions.length === 0
        ? `No tienes los permisos suficientes para crear usuarios de ${createTenantId ? 'empresa' : 'plataforma'}.`
        : '';
    const phoneCode = countries.find((country) => country.id === form.country_id)?.phoneCode;

    const openForm = async (load: () => Promise<{ user: UserDetail | null; roles: CreatableRole[]; entities: AssignableEntity[] }>) => {
        const id = ++requestId.current;
        setEditing(null);
        setForm(EMPTY_USER_FORM);
        setErrors({});
        setEntities([]);
        setIsFormOpen(true);
        setIsLoadingForm(true);
        try {
            const data = await load();
            if (id !== requestId.current) return;
            setEditing(data.user);
            setForm(data.user ? toUserForm(data.user) : EMPTY_USER_FORM);
            setRoles(data.roles);
            setEntities(data.entities);
        } catch (err) {
            if (id !== requestId.current) return;
            toast.error(handleApiError(err));
            setIsFormOpen(false);
        } finally {
            if (id === requestId.current) setIsLoadingForm(false);
        }
    };

    const openCreate = () => openForm(async () => {
        const [roleList, entityList] = await Promise.all([UsersManageService.listCreatableRoles(), loadEntities(createTenantId)]);
        return { user: null, roles: roleList, entities: entityList };
    });

    const openEdit = (publicId: string) => openForm(async () => {
        const user = await UsersManageService.getDetail(publicId);
        return { user, roles: [], entities: await loadEntities(user.tenantId) };
    });

    const closeForm = () => setIsFormOpen(false);

    const updateField = (name: keyof UserForm, value: UserForm[keyof UserForm]) => {
        setForm((prev) => ({ ...prev, [name]: value }));
        setErrors((prev) => ({ ...prev, [name]: undefined }));
    };

    const setField = <K extends keyof PersonForm>(name: K, value: PersonForm[K]) => updateField(name, value);

    const setRole = (roleId: number) => updateField('role_id', roleId);

    const toggleEntity = (publicId: string) => updateField(
        'entities',
        form.entities.includes(publicId) ? form.entities.filter((id) => id !== publicId) : [...form.entities, publicId],
    );

    const handleSave = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const validation: UserFormErrors = validatePersonForm(form, !editing);
        if (!editing && !form.role_id) validation.role_id = 'Selecciona un rol';
        if (!editing && needsEntities && form.entities.length === 0) validation.entities = 'Asigna al menos una empresa o sucursal';
        setErrors(validation);
        if (hasErrors(validation)) return;

        // Solo viajan las asignaciones del alcance; las de fuera las conserva el backend.
        const assignable = new Set(entities.flatMap((company) => [
            ...(company.selectable ? [company.publicId] : []),
            ...company.sucursales.map((sucursal) => sucursal.publicId),
        ]));
        const selected = form.entities.filter((id) => assignable.has(id));
        const person = toPersonUpdatePayload(form);

        setIsSaving(true);
        try {
            const res = editing
                ? await UsersManageService.updateUser(editing.publicId, { ...person, ...(needsEntities ? { entities: selected } : {}) })
                : await UsersManageService.createUser({ ...person, password: form.password, role_id: form.role_id, entities: needsEntities ? selected : [] });
            toast.success(res.message);
            if (res.data.publicId === sessionUser?.publicId) {
                const { firstName, lastName, email } = res.data;
                updateSessionUser({ firstName, lastName, email });
            }
            closeForm();
            onSaved();
        } catch (err) {
            toast.error(handleApiError(err));
        } finally {
            setIsSaving(false);
        }
    };

    return {
        isFormOpen, isLoadingForm, isSaving, editing, openCreate, openEdit, closeForm,
        form, setField, setRole, errors, phoneCode, handleSave,
        roleOptions, noRolesMessage, isPlatformUser, needsEntities, entities, toggleEntity,
    };
};

export default useUserForm;
