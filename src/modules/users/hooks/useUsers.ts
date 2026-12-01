import { useEffect, useState } from 'react';
import ManageUserService from '../../../shared/service/manageUserService';
import { useCatalogActive } from '../../../shared/hooks/useCatalogActive';
import { handleApiError } from '../../../shared/utils/errorHandler';
import toast from '../../../shared/utils/toast';
import { isManagedRole } from '../../../shared/utils/userConstants';
import type { PaginationMeta } from '../../../shared/interfaces/pagination.interface';
import type { UserAdmin, UserFormTarget } from '../../../shared/interfaces/user.interface';

const PAGE_LIMIT = 20; // igual al default de paginationQuerySchema en el backend
const SEARCH_DEBOUNCE_MS = 500;

const EMPTY_PAGINATION: PaginationMeta = { page: 1, limit: PAGE_LIMIT, total: 0, totalPages: 1 };

// Catálogo global de usuarios, paginado en el backend, con búsqueda (nombre o correo), filtros por
// rol y país, edición (UserFormManage, con el árbol del tenant de cada usuario) y permisos directos.
const useUsers = () => {
    const [items, setItems] = useState<UserAdmin[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [pagination, setPagination] = useState<PaginationMeta>(EMPTY_PAGINATION);
    const [reloadToken, setReloadToken] = useState(0);

    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [roleFilter, setRoleFilterValue] = useState('');
    const [countryFilter, setCountryFilterValue] = useState('');

    const { countries, loadCountries, roles, loadRoles } = useCatalogActive();
    const countryOptions = countries.map((country) => ({ value: country.id, label: country.country }));
    const roleOptions = roles.map((role) => ({ value: role.key, label: role.label }));
    const roleLabel = (key: string) => roles.find((role) => role.key === key)?.label ?? key;

    const [editing, setEditing] = useState<UserFormTarget | null>(null);

    const setPage = (page: number) => setPagination((prev) => ({ ...prev, page }));

    // Toda búsqueda o filtro nuevo vuelve a la primera página.
    const setRoleFilter = (value: string) => {
        setRoleFilterValue(value);
        setPage(1);
    };

    const setCountryFilter = (value: string) => {
        setCountryFilterValue(value);
        setPage(1);
    };

    // Debounce del término de búsqueda — evita un request por tecla.
    useEffect(() => {
        const term = search.trim();
        const timeout = setTimeout(() => {
            setDebouncedSearch(term);
            setPage(1);
        }, SEARCH_DEBOUNCE_MS);
        return () => clearTimeout(timeout);
    }, [search]);

    useEffect(() => {
        loadCountries();
        loadRoles();
    }, [loadCountries, loadRoles]);

    useEffect(() => {
        let active = true;

        const fetchUsers = async () => {
            setIsLoading(true);
            try {
                const countryId = countryFilter ? Number(countryFilter) : undefined;
                const res = await ManageUserService.list(pagination.page, PAGE_LIMIT, debouncedSearch, roleFilter, countryId);
                if (active) {
                    setItems(res.data);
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
    }, [pagination.page, debouncedSearch, roleFilter, countryFilter, reloadToken]);

    const reload = () => setReloadToken((token) => token + 1);

    // Edición ────────────────────────────────────────────────────────────────────────────────

    const openEdit = (row: UserAdmin) => {
        if (!isManagedRole(row.role)) return;
        setEditing({ mode: 'edit', role: row.role, publicId: row.publicId, tenantId: row.tenantId });
    };

    const closeEdit = () => setEditing(null);

    return {
        items, isLoading,
        pagination, setPage,
        search, setSearch,
        roleFilter, setRoleFilter, roleOptions, roleLabel,
        countryFilter, setCountryFilter, countryOptions,
        editing, openEdit, closeEdit, reload,
    };
};

export default useUsers;
