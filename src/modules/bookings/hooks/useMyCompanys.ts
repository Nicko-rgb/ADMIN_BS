import { useMemo } from 'react';
import { useSessionStore } from '../../../shared/store/sessionStore';
import { useTenantTree } from '../../../shared/store/tenantStore';

const SYSTEM_SCOPE_LEVEL = 1;

// Empresas del usuario con solo las sucursales a las que tiene acceso; system usa el buscador.
export const useMyCompanys = () => {
    const scopeLevel = useSessionStore((state) => state.scopeLevel);
    const tenantId = useSessionStore((state) => state.user?.tenantId);
    const { companies: treeCompanies, isLoading, error } = useTenantTree(tenantId);

    const companies = useMemo(() => treeCompanies
        .map((company) => ({ ...company, sucursales: company.sucursales.filter((branch) => branch.access) }))
        .filter((company) => company.access || company.sucursales.length > 0), [treeCompanies]);

    return { isSystem: scopeLevel === SYSTEM_SCOPE_LEVEL, tenantId, companies, isLoading, error };
};
