import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { usePermission } from '../../../shared/hooks/usePermission';
import { useEntityNavigation } from '../../../shared/hooks/useHeader';
import { useHashModal } from './useHashModal';
import usePlanUsage from '../../saas/hooks/usePlanUsage';
import { handleApiError, getApiErrorStatus } from '../../../shared/utils/errorHandler';
import toast from '../../../shared/utils/toast';
import SucursalService from '../service/sucursalService';
import SucursalConfigService from '../service/sucursalConfigService';
import SpaceService from '../service/spaceService';
import type { BannerFile } from '../service/sucursalService';
import type { SpaceListItem } from '../interfaces/space.interface';
import type { SucursalDetail, EntityStatus, SucursalModal, SucursalSocialLink, SucursalSetupGuide, SucursalExpandable } from '../interfaces/sucursal.interface';
import type { SucursalConfig, SucursalConfigTab } from '../interfaces/sucursalConfig.interface';
import { usePageTour } from '../../../shared/hooks/usePageTour';
import { sucursalTours } from '../tours';

const SUCURSAL_MODALS: SucursalModal[] = ['sucursal-edit', 'sucursal-config-operativo', 'sucursal-config-redes', 'sucursal-banner', 'space-register'];
const CONFIG_TABS: SucursalConfigTab[] = ['operativo', 'redes'];
const FEATURES_LIMIT = 5;
const SOCIALS_LIMIT = 4;

export type SucursalErrorStatus = 'not_found' | 'forbidden' | 'unknown';

// 'HH:mm:ss' → 'HH:mm'
const shortTime = (value: string) => value.slice(0, 5);

const buildSocials = (config: SucursalConfig | null): SucursalSocialLink[] => {
    if (!config) return [];
    const whatsapp = config.socialWhatsapp
        ? `https://wa.me/${config.socialWhatsapp}${config.whatsappMessage ? `?text=${encodeURIComponent(config.whatsappMessage)}` : ''}`
        : null;
    const links: (SucursalSocialLink | null)[] = [
        config.socialFacebook ? { key: 'facebook', label: 'Facebook', href: config.socialFacebook } : null,
        config.socialInstagram ? { key: 'instagram', label: 'Instagram', href: config.socialInstagram } : null,
        config.socialTiktok ? { key: 'tiktok', label: 'TikTok', href: config.socialTiktok } : null,
        config.socialYoutube ? { key: 'youtube', label: 'YouTube', href: config.socialYoutube } : null,
        whatsapp ? { key: 'whatsapp', label: 'WhatsApp', href: whatsapp } : null,
    ];
    return links.filter((link): link is SucursalSocialLink => link !== null);
};

export const useSucursal = () => {
    const { publicId } = useParams<{ publicId: string }>();
    const navigate = useNavigate();
    const can = usePermission();

    const [sucursal, setSucursal] = useState<SucursalDetail | null>(null);
    // Config para mostrar en la página (redes en el cover, operativo en su card).
    // null = sin config o no se pudo cargar — la página igual se muestra; el modal
    // hace su propio fetch con manejo de errores al abrirse.
    const [config, setConfig] = useState<SucursalConfig | null>(null);
    const [banner, setBanner] = useState<BannerFile | null>(null);
    const [spaces, setSpaces] = useState<SpaceListItem[]>([]);
    const [setupGuide, setSetupGuide] = useState<SucursalSetupGuide | null>(null);
    const [isGuideOpen, setIsGuideOpen] = useState<boolean | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [errorStatus, setErrorStatus] = useState<SucursalErrorStatus | null>(null);
    const [errorMessage, setErrorMessage] = useState('');
    const [reloadToken, setReloadToken] = useState(0);
    const [isTogglingStatus, setIsTogglingStatus] = useState(false);
    const [expanded, setExpanded] = useState<Record<SucursalExpandable, boolean>>({ description: false, features: false, socials: false });
    const [isDescriptionClamped, setIsDescriptionClamped] = useState(false);
    const descriptionRef = useRef<HTMLParagraphElement>(null);
    const { activeModal, openModal, closeModal } = useHashModal(SUCURSAL_MODALS);

    const entity = { type: 'sucursal', publicId, tenantId: sucursal?.tenantId } as const;
    const { navigation } = useEntityNavigation(entity);
    const { planUsage, reloadPlanUsage } = usePlanUsage(sucursal?.tenantId);
    const branchUsage = planUsage?.companyUsage.flatMap((company) => company.branches)
        .find((branch) => branch.publicId === sucursal?.publicId);

    useEffect(() => {
        if (!publicId) return;
        let active = true;

        const fetchSucursal = async () => {
            setIsLoading(true);
            setErrorStatus(null);
            setConfig(null);
            try {
                const [sucursalData, configData, bannerData, spacesData, guideData] = await Promise.all([
                    SucursalService.getByPublicId(publicId),
                    SucursalConfigService.get(publicId).catch(() => null),
                    SucursalService.getBanner(publicId).catch(() => null),
                    SpaceService.listBySucursal(publicId).catch(() => []),
                    SucursalService.getSetupGuide(publicId).catch(() => null),
                ]);
                if (!active) return;
                setSucursal(sucursalData);
                setConfig(configData);
                setBanner(bannerData);
                setSpaces(spacesData);
                setSetupGuide(guideData);
            } catch (err) {
                if (!active) return;
                const status = getApiErrorStatus(err);
                setErrorStatus(status === 404 ? 'not_found' : status === 403 ? 'forbidden' : 'unknown');
                setErrorMessage(handleApiError(err));
            } finally {
                if (active) setIsLoading(false);
            }
        };

        fetchSucursal();

        return () => { active = false; };
    }, [publicId, reloadToken]);

    const reload = () => setReloadToken((token) => token + 1);

    // Recarga solo la portada (tras subir/eliminar desde el modal).
    const reloadBanner = async () => {
        if (!publicId) return;
        const data = await SucursalService.getBanner(publicId).catch(() => null);
        setBanner(data);
    };

    // Recarga los espacios y la guía de publicación (tras registrar uno nuevo).
    const reloadSpaces = async () => {
        if (!publicId) return;
        const [spacesData, guideData] = await Promise.all([
            SpaceService.listBySucursal(publicId).catch(() => []),
            SucursalService.getSetupGuide(publicId).catch(() => null),
        ]);
        setSpaces(spacesData);
        setSetupGuide(guideData);
    };

    // Publicada = operatividad, algún espacio y horarios; redes sociales y cuentas de pago son opcionales.
    const isPublished = Boolean(setupGuide?.operation && setupGuide.space && setupGuide.businessHour);
    // Sin elección del usuario, la guía se muestra abierta mientras falte algo.
    const showGuide = isGuideOpen ?? (setupGuide !== null && !isPublished);
    const toggleGuide = () => setIsGuideOpen(!showGuide);
    const closeGuide = () => setIsGuideOpen(false);

    // Cambia el estado de la sucursal (switch de estado) — el backend devuelve la
    // sucursal actualizada, se aplica directo al estado sin recargar la página.
    const handleToggleStatus = async (status: EntityStatus) => {
        if (!publicId) return;
        setIsTogglingStatus(true);
        toast.loading('Actualizando...')
        try {
            const { data, message } = await SucursalService.toggleStatus(publicId)(status);
            toast.success(message);
            setSucursal(data);
        } catch (err) {
            toast.error(handleApiError(err));
        } finally {
            setIsTogglingStatus(false);
        }
    };

    // Tab del modal de configuración según el hash; null si está cerrado.
    const configTab = CONFIG_TABS.find((tab) => activeModal === `sucursal-config-${tab}`) ?? null;
    const openConfig = (tab: SucursalConfigTab = 'operativo') => openModal(`sucursal-config-${tab}`);

    const handleBannerChanged = () => {
        reloadBanner();
        closeModal();
    };

    const handleSpaceSaved = () => {
        reloadSpaces();
        reloadPlanUsage();
    };

    const branchQuery = `tenant=${sucursal?.tenantId}&branch=${sucursal?.publicId}`;
    const goBack = () => navigate(-1);
    const goToCompany = () => navigate(`/company/${sucursal?.companyPublicId}`);
    const goToPayments = () => navigate(`/company/payments/config?${branchQuery}`);
    const goToPromotions = () => navigate(`/company/sucursal/promotions?${branchQuery}`);
    const goToSpace = (spacePublicId: string) => navigate(`/company/space/${spacePublicId}`);

    const schedule = config?.openingTime && config?.closingTime
        ? `${shortTime(config.openingTime)} – ${shortTime(config.closingTime)}`
        : null;
    const features = config?.features?.split(',').map((feature) => feature.trim()).filter(Boolean) ?? [];
    const socials = buildSocials(config);
    const coordinates = sucursal?.latitude && sucursal?.longitude ? `${sucursal.latitude}, ${sucursal.longitude}` : null;
    const mapsUrl = coordinates ? `https://www.google.com/maps?q=${sucursal?.latitude},${sucursal?.longitude}` : null;

    const toggleExpanded = (block: SucursalExpandable) => setExpanded((prev) => ({ ...prev, [block]: !prev[block] }));
    const visibleFeatures = expanded.features ? features : features.slice(0, FEATURES_LIMIT);
    const visibleSocials = expanded.socials ? socials : socials.slice(0, SOCIALS_LIMIT);

    // Detecta si la descripción supera las 4 líneas del recorte (solo mientras está contraída).
    useEffect(() => {
        const element = descriptionRef.current;
        if (!element || expanded.description) return;
        const check = () => setIsDescriptionClamped(element.scrollHeight > element.clientHeight + 1);
        check();
        const observer = new ResizeObserver(check);
        observer.observe(element);
        return () => observer.disconnect();
    }, [sucursal?.description, expanded.description]);

    usePageTour('page_sucursal', sucursalTours.page_sucursal, !isLoading && sucursal !== null && !activeModal);

    return {
        publicId, entity, sucursal, config, banner, spaces, isLoading, errorStatus, errorMessage,
        retry: reload, isTogglingStatus, handleToggleStatus,
        schedule, features, socials, coordinates, mapsUrl, branchUsage,
        expanded, toggleExpanded, descriptionRef, isDescriptionClamped, visibleFeatures, visibleSocials,
        hasMoreFeatures: features.length > FEATURES_LIMIT,
        hasMoreSocials: socials.length > SOCIALS_LIMIT,
        canEdit: can('sucursal.edit'),
        canConfig: can('sucursal.config'),
        canManagePayments: can('payment.account_manage'),
        canOpenCompany: Boolean(navigation?.canOpenCompany && sucursal?.companyPublicId),
        activeModal, openModal, closeModal, configTab, openConfig, handleBannerChanged, handleSpaceSaved,
        setupGuide, isPublished, showGuide, toggleGuide, closeGuide,
        uploadBanner: publicId ? SucursalService.uploadBanner(publicId) : undefined,
        removeBanner: publicId ? SucursalService.removeBanner(publicId) : undefined,
        goBack, goToCompany, goToPayments, goToPromotions, goToSpace,
    };
};

export default useSucursal;
