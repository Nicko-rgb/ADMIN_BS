import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import UsersManageService from '../service/usersManageService';
import { useCatalogActive } from '../../../shared/hooks/useCatalogActive';
import { handleApiError } from '../../../shared/utils/errorHandler';
import toast from '../../../shared/utils/toast';
import { useSessionStore } from '../../../shared/store/sessionStore';
import { hasErrors } from '../../../shared/utils/formErrors';
import { EMPTY_PERSON_FORM, toPersonPayload, toPersonUpdatePayload, validatePersonForm } from '../../../shared/utils/personForm';
import type { PersonForm, PersonFormErrors } from '../../../shared/interfaces/personForm.interface';
import type { PaginationMeta } from '../../../shared/interfaces/pagination.interface';
import type { UserListItem, UserTree } from '../interfaces/usersManage.interface';

const PAGE_LIMIT = 20;
const SEARCH_DEBOUNCE_MS = 500;

const EMPTY_PAGINATION: PaginationMeta = { page: 1, limit: PAGE_LIMIT, total: 0, totalPages: 1 };

// Listado paginado de usuarios, detalle lateral, alta de usuarios system y edición.
const useUsersList = () => {
    const { countries, loadCountries } = useCatalogActive();
    const countryOptions = countries.map((country) => ({ value: country.id, label: country.country }));

    useEffect(() => { loadCountries(); }, [loadCountries]);

    const [users, setUsers] = useState<UserListItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [pagination, setPagination] = useState<PaginationMeta>(EMPTY_PAGINATION);
    const [page, setPage] = useState(1);

    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [countryFilter, setCountryFilter] = useState('');
    const [reloadToken, setReloadToken] = useState(0);

    const [isDetailOpen, setIsDetailOpen] = useState(false);
    const [detail, setDetail] = useState<UserTree | null>(null);
    const [isLoadingDetail, setIsLoadingDetail] = useState(false);
    // Descarta respuestas de un usuario que ya no es el último pedido.
    const detailRequestId = useRef(0);

    const [isFormOpen, setIsFormOpen] = useState(false);
    // Usuario en edición; null cuando el formulario es de alta.
    const [editing, setEditing] = useState<UserTree | null>(null);
    const editRequestId = useRef(0);
    const sessionPublicId = useSessionStore((state) => state.user?.publicId);
    const updateSessionUser = useSessionStore((state) => state.updateUser);
    const [isSaving, setIsSaving] = useState(false);
    const [form, setForm] = useState<PersonForm>(EMPTY_PERSON_FORM);
    const [formErrors, setFormErrors] = useState<PersonFormErrors>({});
    const phoneCode = countries.find((country) => country.id === form.country_id)?.phoneCode;

    const openDetail = async (publicId: string) => {
        const id = ++detailRequestId.current;
        setIsDetailOpen(true);
        setDetail(null);
        setIsLoadingDetail(true);
        try {
            const data = await UsersManageService.getTree(publicId);
            if (id === detailRequestId.current) setDetail(data);
        } catch (err) {
            if (id !== detailRequestId.current) return;
            toast.error(handleApiError(err));
            setIsDetailOpen(false);
        } finally {
            if (id === detailRequestId.current) setIsLoadingDetail(false);
        }
    };

    const closeDetail = () => setIsDetailOpen(false);

    useEffect(() => {
        if (!isDetailOpen) return;

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setIsDetailOpen(false);
        };
        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [isDetailOpen]);

    const openForm = (user: UserTree | null) => {
        setEditing(user);
        setForm(user ? {
            first_name: user.firstName ?? '',
            last_name: user.lastName ?? '',
            date_birth: user.dateBirth ?? '',
            phone: user.phone ?? '',
            email: user.email ?? '',
            password: '',
            country_id: user.country?.id ?? 0,
            document_type: user.documentType ?? '',
            document_number: user.documentNumber ?? '',
        } : EMPTY_PERSON_FORM);
        setFormErrors({});
        setIsFormOpen(true);
    };

    const openCreate = () => {
        editRequestId.current++;
        openForm(null);
    };

    const openEdit = async (publicId: string) => {
        const id = ++editRequestId.current;
        try {
            const user = await UsersManageService.getTree(publicId);
            if (id === editRequestId.current) openForm(user);
        } catch (err) {
            if (id === editRequestId.current) toast.error(handleApiError(err));
        }
    };

    const closeForm = () => setIsFormOpen(false);

    const setField = <K extends keyof PersonForm>(name: K, value: PersonForm[K]) => {
        setForm((prev) => ({ ...prev, [name]: value }));
        setFormErrors((prev) => ({ ...prev, [name]: undefined }));
    };

    const handleSave = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const errors = validatePersonForm(form, !editing);
        setFormErrors(errors);
        if (hasErrors(errors)) return;

        setIsSaving(true);
        try {
            const res = editing
                ? await UsersManageService.updateUser(editing.publicId, toPersonUpdatePayload(form))
                : await UsersManageService.createSystemUser(toPersonPayload(form));
            toast.success(res.message);
            closeForm();
            if (!editing) setPage(1);
            if (res.data.publicId === sessionPublicId) {
                const { firstName, lastName, email } = res.data;
                updateSessionUser({ firstName, lastName, email });
            }
            setReloadToken((token) => token + 1);
        } catch (err) {
            toast.error(handleApiError(err));
        } finally {
            setIsSaving(false);
        }
    };

    useEffect(() => {
        const timeout = setTimeout(() => {
            setDebouncedSearch(search.trim());
            setPage(1);
        }, SEARCH_DEBOUNCE_MS);
        return () => clearTimeout(timeout);
    }, [search]);

    const changeCountry = (value: string) => {
        setCountryFilter(value);
        setPage(1);
    };

    useEffect(() => {
        let active = true;

        const fetchUsers = async () => {
            setIsLoading(true);
            try {
                const res = await UsersManageService.listAllUsers({
                    page,
                    limit: PAGE_LIMIT,
                    search: debouncedSearch || undefined,
                    countryId: countryFilter ? Number(countryFilter) : undefined,
                });
                if (active) {
                    setUsers(res.data);
                    setPagination(res.pagination);
                }
            } catch (err) {
                if (active) toast.error(handleApiError(err));
            } finally {
                if (active) setIsLoading(false);
            }
        };

        fetchUsers();

        return () => { active = false; };
    }, [page, debouncedSearch, countryFilter, reloadToken]);

    return {
        users, isLoading, pagination, setPage,
        search, setSearch,
        countryFilter, changeCountry, countryOptions,
        isDetailOpen, detail, isLoadingDetail, openDetail, closeDetail,
        isFormOpen, editing, openCreate, openEdit, closeForm,
        form, setField, formErrors, phoneCode,
        isSaving, handleSave,
    };
};

export default useUsersList;
