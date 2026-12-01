import { useEffect, useState } from 'react';
import ContextService from '../service/contextService';
import { handleApiError } from '../utils/errorHandler';
import toast from '../utils/toast';
import type { CompanyContextData, ContextCompany } from '../interfaces/session.interface';

const EMPTY_COMPANIES: ContextCompany[] = [];

// Árbol empresa → sucursales → espacios del tenant; sin tenant no hace request.
export const useTenantTree = (tenantId: string | null | undefined) => {
    const [result, setResult] = useState<{ tenantId: string; tree: CompanyContextData | null; error: string }>({ tenantId: '', tree: null, error: '' });

    useEffect(() => {
        if (!tenantId) return;
        let isCurrent = true;
        ContextService.getContext(tenantId)
            .then((tree) => { if (isCurrent) setResult({ tenantId, tree, error: '' }); })
            .catch((err: unknown) => {
                if (!isCurrent) return;
                const error = handleApiError(err);
                setResult({ tenantId, tree: null, error });
                toast.error(error);
            });
        return () => { isCurrent = false; };
    }, [tenantId]);

    const isLoaded = Boolean(tenantId) && result.tenantId === tenantId;
    const tree = isLoaded ? result.tree : null;
    return {
        tree,
        companies: tree?.companies ?? EMPTY_COMPANIES,
        isLoading: Boolean(tenantId) && !isLoaded,
        error: isLoaded ? result.error : '',
    };
};

export default useTenantTree;
