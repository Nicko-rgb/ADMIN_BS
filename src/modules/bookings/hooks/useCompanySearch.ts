import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { handleApiError } from '../../../shared/utils/errorHandler';
import CompanyService from '../../companys/service/companyService';
import type { PaginationMeta } from '../../../shared/interfaces/pagination.interface';
import type { CompanyAdmin } from '../../companys/interfaces/company.interface';

const PAGE_SIZE = 20;

// Buscador paginado de empresas para system; la búsqueda y la página viven en la URL.
export const useCompanySearch = () => {
    const [params, setParams] = useSearchParams();
    const search = params.get('search')?.trim() ?? '';
    const rawPage = Number(params.get('page') || 1);
    const page = Number.isSafeInteger(rawPage) && rawPage > 0 ? rawPage : 1;
    const [companies, setCompanies] = useState<CompanyAdmin[]>([]);
    const [pagination, setPagination] = useState<PaginationMeta | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    const [retryCount, setRetryCount] = useState(0);

    useEffect(() => {
        let active = true;
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setIsLoading(true);
        setError('');
        CompanyService.list(page, PAGE_SIZE, search)
            .then((response) => {
                if (!active) return;
                setCompanies(response.data);
                setPagination(response.pagination);
            })
            .catch((err) => { if (active) setError(handleApiError(err)); })
            .finally(() => { if (active) setIsLoading(false); });
        return () => { active = false; };
    }, [page, search, retryCount]);

    const updateParams = (nextSearch: string, nextPage: number) => {
        const next = new URLSearchParams();
        if (nextSearch) next.set('search', nextSearch);
        if (nextPage > 1) next.set('page', String(nextPage));
        setParams(next);
    };

    const handleSearch = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        updateParams(String(new FormData(event.currentTarget).get('search') ?? '').trim(), 1);
    };

    return {
        search,
        page,
        companies,
        pagination,
        isLoading,
        error,
        handleSearch,
        goToPage: (nextPage: number) => updateParams(search, nextPage),
        retry: () => setRetryCount((count) => count + 1),
    };
};
