import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTenantParam } from '../../../shared/hooks/useTenantParam';
import UsersManageService from '../service/usersManageService';
import { useCatalogActive } from '../../../shared/hooks/useCatalogActive';
import { usePermission } from '../../../shared/hooks/usePermission';
import { useSessionStore } from '../../../shared/store/sessionStore';
import { handleApiError } from '../../../shared/utils/errorHandler';
import toast from '../../../shared/utils/toast';
import type { PaginationMeta } from '../../../shared/interfaces/pagination.interface';
import type { UserDetail, UserListItem } from '../interfaces/usersManage.interface';

const PAGE_LIMIT = 20;
const SEARCH_DEBOUNCE_MS = 500;

const EMPTY_PAGINATION: PaginationMeta = { page: 1, limit: PAGE_LIMIT, total: 0, totalPages: 1 };

// Listado paginado de usuarios del alcance, detalle lateral y cambio de estado.
const useUsersList = () => {
    const { countries, loadCountries } = useCatalogActive();
    const countryOptions = countries.map((country) => ({ value: country.id, label: country.country }));

    useEffect(() => { loadCountries(); }, [loadCountries]);

    // Sin tenant (system) se listan los usuarios de todos.
    const [, setSearchParams] = useSearchParams();
    const tenantFilter = useTenantParam();
    const sessionTenantId = useSessionStore((state) => state.user?.tenantId);

    const can = usePermission();
    const sessionPublicId = useSessionStore((state) => state.user?.publicId);

    const [users, setUsers] = useState<UserListItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [pagination, setPagination] = useState<PaginationMeta>(EMPTY_PAGINATION);
    const [page, setPage] = useState(1);

    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [countryFilter, setCountryFilter] = useState('');
    const [reloadToken, setReloadToken] = useState(0);

    const [isDetailOpen, setIsDetailOpen] = useState(false);
    const [detail, setDetail] = useState<UserDetail | null>(null);
    const [isLoadingDetail, setIsLoadingDetail] = useState(false);
    // Descarta respuestas de un usuario que ya no es el último pedido.
    const detailRequestId = useRef(0);

    const [statusTarget, setStatusTarget] = useState<UserListItem | null>(null);
    const [isSavingStatus, setIsSavingStatus] = useState(false);

    const [deleteTarget, setDeleteTarget] = useState<UserListItem | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const reload = () => setReloadToken((token) => token + 1);

    const clearTenantFilter = () => {
        setSearchParams({});
        setPage(1);
    };

    // Acciones disponibles sobre un usuario según los permisos de la sesión y su flag `canManage`.
    const actionsFor = (user: UserListItem) => ({
        edit: user.canManage && can('user.edit'),
        permissions: user.canManage && can('user.permission_manage'),
        status: user.canManage && can('user.edit') && user.publicId !== sessionPublicId,
        delete: user.canDelete && can('user.delete'),
    });

    const openDetail = async (publicId: string) => {
        const id = ++detailRequestId.current;
        setIsDetailOpen(true);
        setDetail(null);
        setIsLoadingDetail(true);
        try {
            const data = await UsersManageService.getDetail(publicId);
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

    const askToggleStatus = (user: UserListItem) => setStatusTarget(user);
    const cancelToggleStatus = () => setStatusTarget(null);

    const confirmToggleStatus = async () => {
        if (!statusTarget) return;
        setIsSavingStatus(true);
        try {
            const res = await UsersManageService.setStatus(statusTarget.publicId, !statusTarget.isEnabled);
            toast.success(res.message);
            setDetail((prev) => (prev?.publicId === res.data.publicId ? { ...prev, isEnabled: res.data.isEnabled } : prev));
            setStatusTarget(null);
            reload();
        } catch (err) {
            toast.error(handleApiError(err));
        } finally {
            setIsSavingStatus(false);
        }
    };

    const askDelete = (user: UserListItem) => setDeleteTarget(user);
    const cancelDelete = () => setDeleteTarget(null);

    const confirmDelete = async () => {
        if (!deleteTarget) return;
        setIsDeleting(true);
        try {
            const res = await UsersManageService.deleteUser(deleteTarget.publicId);
            toast.success(res.message);
            if (detail?.publicId === deleteTarget.publicId) setIsDetailOpen(false);
            setDeleteTarget(null);
            reload();
        } catch (err) {
            toast.error(handleApiError(err));
        } finally {
            setIsDeleting(false);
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
                const res = await UsersManageService.listUsers({
                    page,
                    limit: PAGE_LIMIT,
                    search: debouncedSearch || undefined,
                    countryId: countryFilter ? Number(countryFilter) : undefined,
                    tenantId: tenantFilter,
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
    }, [page, debouncedSearch, countryFilter, tenantFilter, reloadToken]);

    return {
        users, isLoading, pagination, setPage, reload,
        search, setSearch,
        countryFilter, changeCountry, countryOptions, countries,
        tenantFilter, clearTenantFilter,
        canClearTenantFilter: Boolean(tenantFilter) && !sessionTenantId,
        canCreate: can('user.create'),
        actionsFor,
        isDetailOpen, detail, isLoadingDetail, openDetail, closeDetail,
        statusTarget, isSavingStatus, askToggleStatus, cancelToggleStatus, confirmToggleStatus,
        deleteTarget, isDeleting, askDelete, cancelDelete, confirmDelete,
    };
};

export default useUsersList;
