import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useSessionStore } from '../store/sessionStore';

// Tenant de la página según `?tenant=`; si falta, agrega a la URL el de la sesión.
export const useTenantParam = (): string | undefined => {
    const [searchParams, setSearchParams] = useSearchParams();
    const sessionTenantId = useSessionStore((state) => state.user?.tenantId);
    const urlTenantId = searchParams.get('tenant');

    useEffect(() => {
        if (urlTenantId || !sessionTenantId) return;
        setSearchParams((params) => {
            params.set('tenant', sessionTenantId);
            return params;
        }, { replace: true });
    }, [urlTenantId, sessionTenantId, setSearchParams]);

    return urlTenantId || sessionTenantId || undefined;
};

export default useTenantParam;
