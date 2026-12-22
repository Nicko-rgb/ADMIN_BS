import {
    Store, Pencil, Settings, Phone, MapPin, Globe, CalendarDays, BriefcaseBusiness, Clock, Dumbbell, Plus,
    Image, ArrowLeft, ExternalLink, Users, Camera, Music2, CirclePlay, MessageCircle, Smartphone,
    EllipsisVertical, CreditCard, Megaphone, Navigation, Wallet, Check, Share2, Sparkles, Layers, Ruler, Timer, ChevronDown,
} from 'lucide-react';
import { MedibleImage } from '../../../shared/components/MedibleImage';
import { LoadingScreen, NotFoundScreen, ForbiddenScreen, Button, EmptyScreen } from '../../../shared/components';
import { PlanUsageBar } from '../../saas/components/PlanUsageBar';
import { usePageHeader } from '../../../shared/store/headerStore';
import { resolveImageUrl, formatPhone } from '../../../shared/utils/formatText';
import { formatDate } from '../../../shared/utils/formatDate';
import SucursalForm from '../components/SucursalForm';
import SucursalConfigForm from '../components/SucursalConfigForm';
import StatusSwitch from '../components/StatusSwitch';
import SpaceForm from '../components/SpaceForm';
import SetupGuide from '../components/SetupGuide';
import useSucursal from '../hooks/useSucursal';
import '../styles/Sucursal.css';

const STATUS_LABELS = { ACTIVE: 'Activo', INACTIVE: 'Inactivo', MAINTENANCE: 'Mantenimiento' } as const;
const STATUS_CLASSNAMES = { ACTIVE: 'active', INACTIVE: 'inactive', MAINTENANCE: 'maintenance' } as const;

const SOCIAL_ICONS = {
    facebook: Users,
    instagram: Camera,
    tiktok: Music2,
    youtube: CirclePlay,
    whatsapp: MessageCircle,
} as const;

const Sucursal = () => {
    const {
        publicId, entity, sucursal, config, banner, spaces, isLoading, errorStatus, errorMessage, retry,
        isTogglingStatus, handleToggleStatus,
        schedule, features, socials, coordinates, mapsUrl, branchUsage,
        expanded, toggleExpanded, descriptionRef, isDescriptionClamped, visibleFeatures, visibleSocials, hasMoreFeatures, hasMoreSocials,
        canEdit, canConfig, canManagePayments, canOpenCompany,
        activeModal, openModal, closeModal, configTab, openConfig, handleBannerChanged, handleSpaceSaved, uploadBanner, removeBanner,
        setupGuide, isPublished, showGuide, toggleGuide, closeGuide,
        goBack, goToCompany, goToPayments, goToPromotions, goToSpace,
    } = useSucursal();

    usePageHeader({ showCard: false, entity, documentTitle: sucursal?.name });

    if (isLoading) {
        return <LoadingScreen message="Cargando sucursal..." />;
    }

    if (errorStatus === 'not_found') {
        return <NotFoundScreen onRetry={retry} message={errorMessage || 'No se pudo encontrar información de esta sucursal'} />;
    }

    if (errorStatus === 'forbidden') {
        return <ForbiddenScreen message={errorMessage} />;
    }

    if (errorStatus === 'unknown') {
        return <NotFoundScreen message={errorMessage} onRetry={retry} />;
    }

    if (!sucursal) {
        return <NotFoundScreen onRetry={retry} message="No se pudo encontrar información de esta sucursal" />;
    }

    return (
        <div className="sucursal_page">
            <div className="sucursal_top">
                <section className="sucursal_hero">
                    <button className="btn_back" onClick={goBack} aria-label="Volver"><ArrowLeft /></button>
                    <div className="cover_tools">
                        {setupGuide && (
                            <button
                                type="button"
                                className={`publish_status ${isPublished ? 'published' : 'unpublished'} ${showGuide ? 'is_open' : ''}`}
                                aria-expanded={showGuide}
                                onClick={toggleGuide}
                            >
                                <span className="status_dot" aria-hidden="true" />
                                {isPublished ? 'Publicada' : 'No publicada'}
                                <ChevronDown size={15} className="status_chevron" />
                            </button>
                        )}
                        <div className="cover_menu" data-tour="sucursal-menu">
                            <button type="button" className="cover_menu_trigger" aria-haspopup="menu" aria-label="Acciones de la sucursal" title="Acciones">
                                <EllipsisVertical size={18} />
                            </button>
                            <div className="cover_menu_list" role="menu" aria-label="Acciones de la sucursal">
                                {canEdit && (
                                    <button type="button" role="menuitem" className="cover_menu_item" onClick={() => openModal('sucursal-banner')}>
                                        <Image size={16} /> Portada
                                    </button>
                                )}
                                {canOpenCompany && (
                                    <button type="button" role="menuitem" className="cover_menu_item" onClick={goToCompany}>
                                        <BriefcaseBusiness size={16} /> Mi Empresa
                                    </button>
                                )}
                                {canManagePayments && (
                                    <button type="button" role="menuitem" className="cover_menu_item" onClick={goToPayments}>
                                        <CreditCard size={16} /> Cuenta de Pagos
                                    </button>
                                )}
                                <button type="button" role="menuitem" className="cover_menu_item" onClick={goToPromotions}>
                                    <Megaphone size={16} /> Promociones
                                </button>
                            </div>
                        </div>
                    </div>
                    {banner ? (
                        <img className="cover_image" src={resolveImageUrl(banner.url)} alt={`Portada de ${sucursal.name}`} />
                    ) : (
                        <div className="cover_placeholder" aria-hidden />
                    )}
                    <div className="cover_overlay" />
                    <div className="cover_panel">
                        <div className="cover_identity">
                            <div className="cover_avatar center bg_blur"><Store size={26} /></div>
                            <div className="identity_text">
                                <h1 className="cover_text" title={sucursal.name}>{sucursal.name}</h1>
                                <StatusSwitch value={sucursal.status} onChange={handleToggleStatus} disabled={isTogglingStatus} tourTarget="sucursal-status" />
                            </div>
                        </div>
                        <ul className="cover_facts">
                            <li data-tour="sucursal-schedule">
                                <span className="fact_label"><Clock size={13} /> Horario</span>
                                <strong>{schedule ?? '—'}</strong>
                            </li>
                            <li data-tour="sucursal-price">
                                <span className="fact_label"><Wallet size={13} /> Precio desde</span>
                                <strong>{config?.minPrice ? `${sucursal.currency?.symbol ?? ''} ${config.minPrice}`.trim() : '—'}</strong>
                            </li>
                            <li>
                                <span className="fact_label"><Dumbbell size={13} /> Espacios</span>
                                <strong>{spaces.length}</strong>
                            </li>
                        </ul>
                    </div>
                </section>

                <section className="sucursal_info card">
                    <header className="block_header">
                        <span className="block_icon center"><Store size={18} /></span>
                        <div className="heading">
                            <h2>Información</h2>
                            <p>Cómo se presenta en el Portal.</p>
                        </div>
                        {canEdit && <Button text="Editar" icon={Pencil} color="secondary" size="sm" onClick={() => openModal('sucursal-edit')} data-tour="sucursal-edit" />}
                    </header>

                    <p ref={descriptionRef} className={`description ${sucursal.description ? '' : 'empty'} ${expanded.description ? 'expanded' : ''}`}>
                        {sucursal.description || 'Sin descripción'}
                        {isDescriptionClamped && (
                            <button type="button" className="see_more" onClick={() => toggleExpanded('description')}>
                                {expanded.description ? 'Ver menos' : 'Ver más'}
                            </button>
                        )}
                    </p>

                    <div className="info_group">
                        <div className="group_head">
                            <span className="label"><Sparkles size={14} /> Características</span>
                            {canConfig && (
                                <button type="button" className="group_edit" onClick={() => openConfig('operativo')} aria-label="Editar características" title="Editar" data-tour="sucursal-config-edit">
                                    <Pencil size={14} />
                                </button>
                            )}
                        </div>
                        {features.length > 0 ? (
                            <div className="feature_list">
                                {visibleFeatures.map((feature) => (
                                    <span className="feature_chip" key={feature}><Check size={13} />{feature}</span>
                                ))}
                                {hasMoreFeatures && (
                                    <button type="button" className="feature_chip more" onClick={() => toggleExpanded('features')}>
                                        {expanded.features ? 'Ver menos' : 'Ver más'}
                                    </button>
                                )}
                            </div>
                        ) : (
                            <p className="empty_hint">Sin características registradas.</p>
                        )}
                    </div>

                    <div className="info_group" data-tour="sucursal-socials">
                        <div className="group_head">
                            <span className="label"><Share2 size={14} /> Redes sociales</span>
                            {canConfig && (
                                <button type="button" className="group_edit" onClick={() => openConfig('redes')} aria-label="Editar redes sociales" title="Editar">
                                    <Pencil size={14} />
                                </button>
                            )}
                        </div>
                        {socials.length > 0 ? (
                            <div className="info_chips">
                                {visibleSocials.map(({ key, label, href }) => {
                                    const Icon = SOCIAL_ICONS[key];
                                    return (
                                        <a key={key} className={`info_chip link ${key}`} href={href} target="_blank" rel="noreferrer">
                                            <span className="chip_value"><Icon size={16} /><span>{label}</span><ExternalLink size={13} /></span>
                                        </a>
                                    );
                                })}
                                {hasMoreSocials && (
                                    <button type="button" className="info_chip more" onClick={() => toggleExpanded('socials')}>
                                        <span className="chip_value"><span>{expanded.socials ? 'Ver menos' : 'Ver más'}</span></span>
                                    </button>
                                )}
                            </div>
                        ) : (
                            <p className="empty_hint">Sin redes sociales registradas.</p>
                        )}
                    </div>
                </section>
            </div>

            <section className="sucursal_contact card">
                <header className="block_header">
                    <span className="block_icon center"><MapPin size={18} /></span>
                    <div className="heading">
                        <h2>Ubicación y contacto</h2>
                        <p>Dirección, teléfonos y enlaces de la sucursal.</p>
                    </div>
                    {canEdit && <Button text="Editar" icon={Pencil} color="secondary" size="sm" onClick={() => openModal('sucursal-edit')} />}
                </header>

                <div className="info_chips">
                    <span className="info_chip">
                        <span className="chip_label">Dirección</span>
                        <span className="chip_value"><MapPin size={16} /><span title={sucursal.address}>{sucursal.address}</span></span>
                    </span>
                    <span className="info_chip">
                        <span className="chip_label">Ubicación</span>
                        <span className="chip_value">
                            {sucursal.country?.flagUrl && <img src={sucursal.country.flagUrl} alt="" />}
                            <span>{[sucursal.country?.name, sucursal.ubigeo?.formatted].filter(Boolean).join(' · ')}</span>
                        </span>
                    </span>
                    <span className="info_chip">
                        <span className="chip_label">Celular</span>
                        <span className="chip_value"><Smartphone size={16} /><span>{formatPhone(sucursal.country?.phoneCode, sucursal.phoneCell)}</span></span>
                    </span>
                    {sucursal.phone && (
                        <span className="info_chip">
                            <span className="chip_label">Teléfono fijo</span>
                            <span className="chip_value"><Phone size={16} /><span>{sucursal.phone}</span></span>
                        </span>
                    )}
                    {sucursal.website && (
                        <a className="info_chip link" href={sucursal.website} target="_blank" rel="noreferrer">
                            <span className="chip_label">Sitio web</span>
                            <span className="chip_value"><Globe size={16} /><span>{sucursal.website}</span><ExternalLink size={13} /></span>
                        </a>
                    )}
                    {mapsUrl && (
                        <a className="info_chip link" href={mapsUrl} target="_blank" rel="noreferrer">
                            <span className="chip_label">Google Maps</span>
                            <span className="chip_value"><Navigation size={16} /><span>{coordinates}</span><ExternalLink size={13} /></span>
                        </a>
                    )}
                    <span className="info_chip">
                        <span className="chip_label">Registrada</span>
                        <span className="chip_value"><CalendarDays size={16} /><span>{formatDate(sucursal.createdAt)}</span></span>
                    </span>
                </div>
            </section>

            <section className="sucursal_spaces card">
                <header className="block_header">
                    <span className="block_icon center"><Dumbbell size={18} /></span>
                    <div className="heading">
                        <h2>Espacios deportivos</h2>
                        <p>Canchas y recursos disponibles para reservar.</p>
                    </div>
                    <div className="controls">
                        <PlanUsageBar value={branchUsage?.spaces} label="Espacios" />
                        <Button text="Espacio" icon={Plus} onClick={() => openModal('space-register')} data-tour="sucursal-space-add" />
                    </div>
                </header>
                {spaces.length > 0 ? (
                    <div className="spaces_grid">
                        {spaces.map((space, index) => (
                            <article className="space_card card" key={space.publicId} data-tour={index === 0 ? 'sucursal-space-card' : undefined}>
                                <div className="card_head">
                                    <div className="avatar center">{space.name.charAt(0).toUpperCase()}</div>
                                    <div className="title">
                                        <h3 className="name" title={space.name}>{space.name}</h3>
                                        <span className="sport">{[space.sport, space.categoryName].filter(Boolean).join(' · ') || '—'}</span>
                                    </div>
                                    <span className={`status_badge ${STATUS_CLASSNAMES[space.status]}`}>{STATUS_LABELS[space.status]}</span>
                                </div>
                                <ul className="card_specs">
                                    <li title="Superficie"><Layers size={15} /><span>{space.surfaceName || '—'}</span></li>
                                    <li title="Capacidad"><Users size={15} /><span>{space.capacity ? `${space.capacity} personas` : '—'}</span></li>
                                    <li title="Dimensiones"><Ruler size={15} /><span>{space.dimensions || '—'}</span></li>
                                    <li title="Duración de reserva"><Timer size={15} /><span>{space.minimumBookingMinutes}–{space.maximumBookingMinutes} min</span></li>
                                </ul>
                                <Button text="Administrar" icon={Settings} color="secondary" size="lg" onClick={() => goToSpace(space.publicId)} />
                            </article>
                        ))}
                    </div>
                ) : (
                    <EmptyScreen icon={Dumbbell} message="Todavía no tiene espacios" size="sm" />
                )}
            </section>

            {activeModal === 'sucursal-edit' && sucursal.companyPublicId && (
                <SucursalForm
                    onClose={closeModal}
                    companyPublicId={sucursal.companyPublicId}
                    sucursalPublicId={publicId ?? null}
                    onSaved={retry}
                />
            )}

            {configTab && publicId && (
                <SucursalConfigForm
                    onClose={closeModal}
                    sucursalPublicId={publicId}
                    onSaved={retry}
                    activeTab={configTab}
                    onTabChange={openConfig}
                />
            )}

            <MedibleImage
                isOpen={activeModal === 'sucursal-banner' && !!publicId}
                onClose={closeModal}
                title="Portada de la sucursal"
                icon={Image}
                accept="image"
                media={banner}
                onChanged={handleBannerChanged}
                save={uploadBanner}
                remove={removeBanner}
                size="md"
            />

            {activeModal === 'space-register' && publicId && (
                <SpaceForm mode="create" sucursalPublicId={publicId} onClose={closeModal} onSaved={handleSpaceSaved} />
            )}

            {setupGuide && showGuide && (
                <SetupGuide guide={setupGuide} sucursal={sucursal} spaces={spaces} isPublished={isPublished} onClose={closeGuide} />
            )}
        </div>
    );
};

export default Sucursal;
