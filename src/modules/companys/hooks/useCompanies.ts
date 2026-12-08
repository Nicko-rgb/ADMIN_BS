import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import CompanyService from '../service/companyService';
import { useSessionStore } from '../../../shared/store/sessionStore';
import { useTenantParam, useTenantTree } from '../../../shared/store/tenantStore';
import { useCatalogActive } from '../../../shared/hooks/useCatalogActive';
import { handleApiError } from '../../../shared/utils/errorHandler';
import toast from '../../../shared/utils/toast';
import type { PaginationMeta } from '../../../shared/interfaces/pagination.interface';
import type { CompanyAdmin, CompanyEnabled } from '../interfaces/company.interface';

const PAGE_LIMIT = 20; // igual al default de paginationQuerySchema en el backend
const SEARCH_DEBOUNCE_MS = 500;

const EMPTY_PAGINATION: PaginationMeta = { page: 1, limit: PAGE_LIMIT, total: 0, totalPages: 1 };

/**
 * Entrada a Empresas según el usuario: plataforma ve la tabla (o las cards de un `?tenant=`),
 * el dueño las cards de su tenant (con una sola empresa entra directo a ella)
 * y los niveles 3 y 4 van directo a su primera sucursal.
 */
const useCompanies = () => {
    const navigate = useNavigate();
    const [, setSearchParams] = useSearchParams();
    const sessionTenantId = useSessionStore((state) => state.user?.tenantId ?? null);
    const scopeLevel = useSessionStore((state) => state.scopeLevel);
    const isOwner = scopeLevel === 2;
    const isBranchLevel = scopeLevel === 3 || scopeLevel === 4;
    const tenantFilter = useTenantParam();
    const isCardsView = Boolean(tenantFilter);

    const { companies: tree, isLoading: isLoadingTree } = useTenantTree(isBranchLevel ? sessionTenantId : null);
    const firstSucursalId = tree.flatMap((company) => company.sucursales).find((sucursal) => sucursal.access)?.publicId;
    const hasNoBranches = isBranchLevel && !isLoadingTree && !firstSucursalId;

    useEffect(() => {
        if (firstSucursalId) navigate(`/company/sucursal/${firstSucursalId}`, { replace: true });
    }, [firstSucursalId, navigate]);

    const clearTenantFilter = () => setSearchParams((params) => {
        params.delete('tenant');
        return params;
    });

    const { countries, loadCountries } = useCatalogActive();
    const countryOptions = (countries ?? []).map((country) => ({ value: country.id, label: country.country }));

    useEffect(() => { loadCountries(); }, [loadCountries]);

    const [items, setItems] = useState<CompanyAdmin[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [pagination, setPagination] = useState<PaginationMeta>(EMPTY_PAGINATION);

    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [countryFilter, setCountryFilter] = useState('');
    const [statusFilter, setStatusFilter] = useState<CompanyEnabled | ''>('');

    const setPage = (page: number) => setPagination((prev) => ({ ...prev, page }));

    // Debounce del término de búsqueda — evita un request por tecla.
    useEffect(() => {
        const timeout = setTimeout(() => setDebouncedSearch(search.trim()), SEARCH_DEBOUNCE_MS);
        return () => clearTimeout(timeout);
    }, [search]);

    // Toda búsqueda o filtro nuevo vuelve a la primera página.
    useEffect(() => {
        setPage(1);
    }, [debouncedSearch, countryFilter, statusFilter]);

    useEffect(() => {
        if (isBranchLevel) return;
        let active = true;

        const fetchCompanies = async () => {
            setIsLoading(true);
            try {
                const countryId = countryFilter ? Number(countryFilter) : undefined;
                const res = await CompanyService.list(pagination.page, PAGE_LIMIT, debouncedSearch, countryId, statusFilter, tenantFilter);
                if (active && isOwner && res.pagination.total === 1) {
                    navigate(`/company/${res.data[0].publicId}`, { replace: true });
                    return;
                }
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

        fetchCompanies();

        return () => { active = false; };
        // eslint-disable-next-line react-hooks/exhaustive-deps -- solo pagination.page dispara refetch, no todo el objeto (cambiaría de referencia en cada setPagination)
    }, [pagination.page, debouncedSearch, countryFilter, statusFilter, tenantFilter, isBranchLevel]);

    return {
        items, isLoading, pagination, setPage,
        search, setSearch,
        countryFilter, setCountryFilter, countryOptions,
        statusFilter, setStatusFilter,
        isCardsView,
        isRedirecting: isBranchLevel && !hasNoBranches,
        hasNoBranches,
        clearTenantFilter,
        canClearTenantFilter: isCardsView && !sessionTenantId,
    };
};

export default useCompanies;
