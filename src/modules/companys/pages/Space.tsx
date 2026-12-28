import {
    ArrowLeft, Image, Clock, Dumbbell, CalendarDays, Layers, Ruler, Users, Wrench, Tag, ImagePlus, Pencil, Trash2,
    Play, Settings, EllipsisVertical, Store, Wallet, Timer, CalendarCheck, Sun,
} from 'lucide-react';
import { LoadingScreen, NotFoundScreen, ForbiddenScreen, Button, EmptyScreen, Dialog, MedibleImage, Tabs } from '../../../shared/components';
import { usePageHeader } from '../../../shared/store/headerStore';
import { formatDate } from '../../../shared/utils/formatDate';
import { resolveImageUrl } from '../../../shared/utils/formatText';
import SpaceForm from '../components/SpaceForm';
import StatusSwitch from '../components/StatusSwitch';
import BusinessHour from '../components/BussinesHour';
import useSpace from '../hooks/useSpace';
import { formatMoney } from '../../../shared/utils/formatNumber';
import '../styles/Space.css';

const DAY_LABELS = {
    MONDAY: 'Lunes',
    TUESDAY: 'Martes',
    WEDNESDAY: 'Miércoles',
    THURSDAY: 'Jueves',
    FRIDAY: 'Viernes',
    SATURDAY: 'Sábado',
    SUNDAY: 'Domingo',
} as const;

// 'HH:mm:ss' → 'HH:mm'
const formatTime = (time: string) => time.slice(0, 5);

const Space = () => {
    const {
        spacePublicId, space, media, isLoading, mLoading, hLoading, errorStatus, errorMessage, retry,
        weekSchedule, bookingSummary, businessHours, reloadHours,
        activeTab, handleTabChange, activeModal, openModal, closeModal,
        mediaToView, viewMedia, closeMediaModal, handleMediaChanged, uploadMedia, removeMedia,
        mediaToDelete, askDeleteMedia, cancelDeleteMedia, isDeleting, handleDeleteMedia,
        isTogglingStatus, handleToggleStatus,
        goBack, goToSucursal
    } = useSpace();

    usePageHeader({
        showCard: false,
        entity: { type: 'space', publicId: spacePublicId, tenantId: space?.parent?.tenantId },
        documentTitle: space?.name,
    });

    if (isLoading) {
        return <LoadingScreen message="Cargando espacio..." />;
    }

    if (errorStatus === 'not_found') {
        return <NotFoundScreen onRetry={retry} message={errorMessage || 'El espacio deportivo que buscás no existe.'} />;
    }

    if (errorStatus === 'forbidden') {
        return <ForbiddenScreen onRetry={retry} message={errorMessage || 'No tenés acceso a este espacio.'} />;
    }

    if (errorStatus === 'unknown') {
        return <NotFoundScreen message={errorMessage} onRetry={retry} />;
    }

    if (!space || !spacePublicId) {
        return <NotFoundScreen message="No se pudo encontrar información de este espacio" />;
    }

    const todayHours = bookingSummary.today.hours.filter((hour) => !hour.isClosed);

    return (
        <div className="space_page">
            <section className="space_header card">
                <button className="btn_back center" onClick={goBack} aria-label="Volver"><ArrowLeft size={18} /></button>
                <div className="avatar center">{space.name.charAt(0).toUpperCase()}</div>
                <div className="identity">
                    {space.parent && <span className="kicker"><Store size={13} /> {space.parent.sucursalName}</span>}
                    <h1 className="name">{space.name}</h1>
                </div>
                <StatusSwitch value={space.status} onChange={handleToggleStatus} disabled={isTogglingStatus} tourTarget="space-status" />
                <div className="actions">
                    <Button text="Editar" icon={Pencil} onClick={() => openModal('space-edit')} data-tour="space-edit" />
                    <div className="context_menu" data-tour="space-menu">
                        <button type="button" className="menu_trigger" aria-haspopup="menu" aria-label="Más acciones" title="Más acciones">
                            <EllipsisVertical size={18} />
                        </button>
                        <div className="menu_list" role="menu" aria-label="Acciones del espacio">
                            <button type="button" role="menuitem" className="menu_item" onClick={() => openModal('space-media')}>
                                <ImagePlus size={16} /> Añadir multimedia
                            </button>
                            <button type="button" role="menuitem" className="menu_item" onClick={() => openModal('space-hours')}>
                                <Clock size={16} /> Configurar horarios
                            </button>
                            {space.parent && (
                                <button type="button" role="menuitem" className="menu_item" onClick={goToSucursal}>
                                    <Store size={16} /> Ir a la sucursal
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </section>

            <div className="space_body">
                <div className="main_column">
                    <section className="space_features card">
                        <header className="block_header">
                            <span className="block_icon center"><Dumbbell size={18} /></span>
                            <div className="heading">
                                <h2>Características</h2>
                                <p>Lo que el cliente ve del espacio antes de reservar.</p>
                            </div>
                        </header>
                        <div className="info_chips">
                            <span className="info_chip">
                                <span className="chip_label">Deporte</span>
                                <span className="chip_value"><Dumbbell size={16} /><span>{space.sport ?? '—'}</span></span>
                            </span>
                            <span className="info_chip">
                                <span className="chip_label">Categoría</span>
                                <span className="chip_value"><Tag size={16} /><span>{space.categoryName}</span></span>
                            </span>
                            <span className="info_chip">
                                <span className="chip_label">Superficie</span>
                                <span className="chip_value"><Layers size={16} /><span>{space.surfaceName}</span></span>
                            </span>
                            <span className="info_chip">
                                <span className="chip_label">Capacidad</span>
                                <span className="chip_value"><Users size={16} /><span>{space.capacity ? `${space.capacity} personas` : '—'}</span></span>
                            </span>
                            <span className="info_chip">
                                <span className="chip_label">Dimensiones</span>
                                <span className="chip_value"><Ruler size={16} /><span>{space.dimensions || '—'}</span></span>
                            </span>
                            {space.equipment && (
                                <span className="info_chip">
                                    <span className="chip_label">Equipamiento</span>
                                    <span className="chip_value"><Wrench size={16} /><span>{space.equipment}</span></span>
                                </span>
                            )}
                            <span className="info_chip">
                                <span className="chip_label">Creado</span>
                                <span className="chip_value"><CalendarDays size={16} /><span>{formatDate(space.createdAt)}</span></span>
                            </span>
                        </div>
                    </section>

                    <section className="space_tabs card">
                        <div className="tabs_head">
                            <Tabs
                                tabs={[
                                    { key: 'schedule', label: 'Horarios y precios', icon: Clock },
                                    { key: 'gallery', label: `Galería (${media.length})`, icon: Image },
                                ]}
                                activeKey={activeTab}
                                onChange={handleTabChange}
                                tourTarget="space-tabs"
                            />
                            {activeTab === 'schedule' ? (
                                <Button text="Configurar" icon={Settings} color="secondary" size="sm" onClick={() => openModal('space-hours')} data-tour="space-hours-config" />
                            ) : (
                                <Button text="Añadir" icon={ImagePlus} color="secondary" size="sm" onClick={() => openModal('space-media')} />
                            )}
                        </div>

                        {activeTab === 'schedule' && (hLoading ? (
                            <LoadingScreen message="Cargando horarios..." size="sm" />
                        ) : businessHours.length > 0 ? (
                            <ul className="week_list">
                                {weekSchedule.map(({ day, hours, isClosed }) => (
                                    <li key={day} className={day === bookingSummary.today.day ? 'today' : ''}>
                                        <span className="day">{DAY_LABELS[day]}</span>
                                        <div className="slots">
                                            {hours.length === 0 ? (
                                                <span className="day_note">Sin horario</span>
                                            ) : isClosed ? (
                                                <span className="day_note closed">Cerrado</span>
                                            ) : (
                                                hours.filter((hour) => !hour.isClosed).map((hour) => (
                                                    <span className="slot" key={hour.hourId}>
                                                        {formatTime(hour.startTime)} – {formatTime(hour.endTime)}
                                                        <strong>{formatMoney(hour.price, space.currency?.symbol)}</strong>
                                                    </span>
                                                ))
                                            )}
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <EmptyScreen icon={Clock} message="Todavía no hay horarios registrados" size="sm" />
                        ))}

                        {activeTab === 'gallery' && (mLoading ? (
                            <LoadingScreen message="Cargando galería..." size="sm" />
                        ) : media.length > 0 ? (
                            <div className="media_grid">
                                {media.map((file) => (
                                    <figure className="media_item" key={file.publicId}>
                                        <button type="button" className="media_preview" onClick={() => viewMedia(file)}>
                                            {file.type === 'VIDEO' ? (
                                                <>
                                                    <video src={resolveImageUrl(file.url)} muted />
                                                    <Play className="play_icon bg_blur" size={28} />
                                                </>
                                            ) : (
                                                <img src={resolveImageUrl(file.url)} alt={file.description || file.fileName} />
                                            )}
                                        </button>
                                        <button type="button" className="media_delete center" onClick={() => askDeleteMedia(file)} aria-label="Eliminar archivo">
                                            <Trash2 size={15} />
                                        </button>
                                        <figcaption title={file.description || file.fileName}>{file.description || file.fileName}</figcaption>
                                    </figure>
                                ))}
                            </div>
                        ) : (
                            <EmptyScreen icon={Image} message="Agregá fotos o videos del espacio" size="sm" />
                        ))}
                    </section>
                </div>

                <aside className="side_column">
                    <section className="space_booking card">
                        <header className="block_header">
                            <span className="block_icon center"><CalendarCheck size={18} /></span>
                            <div className="heading">
                                <h2>Reserva</h2>
                                <p>Resumen para el cliente.</p>
                            </div>
                        </header>
                        <div className="booking_stats">
                            <div className="stat">
                                <span className="label"><Wallet size={14} /> Desde</span>
                                <strong>{bookingSummary.minPrice !== null ? formatMoney(bookingSummary.minPrice, space.currency?.symbol) : '—'}</strong>
                            </div>
                            <div className="stat">
                                <span className="label"><Timer size={14} /> Duración</span>
                                <strong>{space.minimumBookingMinutes}–{space.maximumBookingMinutes} min</strong>
                            </div>
                            <div className="stat">
                                <span className="label"><CalendarDays size={14} /> Abierto</span>
                                <strong>{bookingSummary.openDays} de 7 días</strong>
                            </div>
                            <div className="stat">
                                <span className="label"><Users size={14} /> Capacidad</span>
                                <strong>{space.capacity ?? '—'}</strong>
                            </div>
                        </div>
                        <div className="today">
                            <span className="label"><Sun size={14} /> Hoy, {DAY_LABELS[bookingSummary.today.day].toLowerCase()}</span>
                            {todayHours.length > 0 ? (
                                <div className="slots">
                                    {todayHours.map((hour) => (
                                        <span className="slot" key={hour.hourId}>{formatTime(hour.startTime)} – {formatTime(hour.endTime)}</span>
                                    ))}
                                </div>
                            ) : (
                                <span className="day_note closed">Cerrado</span>
                            )}
                        </div>
                    </section>
                </aside>
            </div>

            <MedibleImage
                isOpen={mediaToView !== null || activeModal === 'space-media'}
                onClose={closeMediaModal}
                title="Galería del espacio"
                icon={Image}
                accept="media"
                showDescription
                media={mediaToView}
                save={mediaToView ? undefined : uploadMedia}
                remove={removeMedia}
                onChanged={handleMediaChanged}
                size="md"
            />

            <Dialog
                isOpen={mediaToDelete !== null}
                onClose={cancelDeleteMedia}
                title="Eliminar archivo"
                description={`¿Seguro que querés eliminar "${mediaToDelete?.description || mediaToDelete?.fileName}" de la galería? Esta acción no se puede deshacer.`}
                variant="danger"
                primaryAction={{ label: isDeleting ? 'Eliminando...' : 'Eliminar', onClick: handleDeleteMedia, icon: Trash2 }}
                secondaryAction={{ label: 'Cancelar', onClick: cancelDeleteMedia }}
            />

            {activeModal === 'space-edit' && (
                <SpaceForm
                    mode="edit"
                    sucursalPublicId={spacePublicId}
                    spacePublicId={spacePublicId}
                    space={space}
                    onClose={closeModal}
                    onSaved={retry}
                />
            )}

            <BusinessHour
                isOpen={activeModal === 'space-hours'}
                onClose={closeModal}
                spacePublicId={spacePublicId}
                businessHours={businessHours}
                onSaved={reloadHours}
                openTime={space.configSucursal?.openTime ?? null}
                closeTime={space.configSucursal?.closeTime ?? null}
            />

        </div>
    );
};

export default Space;
