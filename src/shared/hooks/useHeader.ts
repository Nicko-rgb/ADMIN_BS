import { useLocation, useNavigate } from 'react-router-dom';
import { useSessionStore } from '../store/sessionStore';
import { useHeaderStore } from '../store/headerStore';
import { useTenantTree } from '../store/tenantStore';
import { usePermission } from './usePermission';
import type { ContextCompany } from '../interfaces/session.interface';
import type { EntityNavigation, HeaderBreadcrumb, HeaderEntity } from '../interfaces/header.interface';

const findEntityPath = (companies: ContextCompany[], entity: HeaderEntity) => {
    for (const company of companies) {
        if (entity.type === 'company' && company.publicId === entity.publicId) return { company };
        for (const sucursal of company.sucursales) {
            if (entity.type === 'sucursal' && sucursal.publicId === entity.publicId) return { company, sucursal };
            const space = entity.type === 'space' ? sucursal.spaces.find((item) => item.publicId === entity.publicId) : undefined;
            if (space) return { company, sucursal, space };
        }
    }
    return {};
};

const sucursalOptionsOf = (companies: ContextCompany[]) => {
    const withAccess = companies.filter((company) => company.sucursales.some((sucursal) => sucursal.access));
    return withAccess.flatMap((company) => company.sucursales
        .filter((sucursal) => sucursal.access)
        .map((sucursal) => ({
            value: sucursal.publicId,
            label: withAccess.length > 1 ? `${company.name} · ${sucursal.name}` : sucursal.name,
        })));
};

/**
 * Breadcrumbs Empresas → Empresa → Sucursal → Espacio, selector de sucursales y acceso a la empresa,
 * resueltos desde el árbol del tenant según el alcance de la sesión.
 */
export const useEntityNavigation = (entity: HeaderEntity | undefined) => {
    const navigate = useNavigate();
    const location = useLocation();
    const can = usePermission();
    const scopeLevel = useSessionStore((state) => state.scopeLevel);
    const isTenantUser = useSessionStore((state) => Boolean(state.user?.tenantId));
    const { companies } = useTenantTree(entity?.tenantId);

    const resolve = (current: HeaderEntity): EntityNavigation => {
        const { company, sucursal, space } = findEntityPath(companies, current);
        const canViewCompanies = can('company.view');
        const isTopLevel = scopeLevel === 1 || scopeLevel === 2;
        const canOpenCompany = canViewCompanies && Boolean(company) && (isTopLevel || Boolean(company?.access));
        const lastNode = current.current ? null : (space ?? sucursal ?? company);
        const link = (label: string, path: string, node: object): HeaderBreadcrumb => (node === lastNode ? { label } : { label, path });

        const showSwitcher = isTenantUser && current.type !== 'company' && current.switcher !== false;

        return {
            breadcrumbs: [
                ...(canViewCompanies && isTopLevel ? [{ label: 'Empresas', path: '/companys' }] : []),
                ...(company ? [canOpenCompany ? link(company.name, `/company/${company.publicId}`, company) : { label: company.name }] : [{ label: 'Cargando...' }]),
                ...(sucursal ? [link(sucursal.name, `/company/sucursal/${sucursal.publicId}`, sucursal)] : []),
                ...(space ? [link(space.name, `/company/space/${space.publicId}`, space)] : []),
                ...(current.current ? [{ label: current.current }] : []),
            ],
            sucursalOptions: showSwitcher ? sucursalOptionsOf(companies) : [],
            sucursalPublicId: sucursal?.publicId ?? null,
            canOpenCompany,
        };
    };

    const navigation = entity ? resolve(entity) : null;

    // Cambia de sucursal en la misma página si la URL la nombra; si no, abre la sucursal.
    const switchSucursal = (publicId: string) => {
        const currentId = navigation?.sucursalPublicId;
        const url = `${location.pathname}${location.search}`;
        navigate(currentId && url.includes(currentId) ? url.replace(currentId, publicId) : `/company/sucursal/${publicId}`);
    };

    return { navigation, switchSucursal };
};

// Todo lo que pinta el header: configuración de la página, navegación por entidad y botón del tour.
export const useHeader = () => {
    const config = useHeaderStore((state) => state.config);
    const tour = useHeaderStore((state) => state.tour);
    const restartTour = useHeaderStore((state) => state.restartTour);
    const user = useSessionStore((state) => state.user);
    const { navigation, switchSucursal } = useEntityNavigation(config.entity);

    const replayTour = () => {
        if (tour.activeKey) restartTour(tour.activeKey);
    };

    return { config, user, navigation, switchSucursal, tour, replayTour };
};

export default useHeader;
