import { Bell, ChevronDown, ChevronRight, CircleHelp, House, Store, User } from 'lucide-react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { useHeader } from '../hooks/useHeader';
import { useSelectField } from '../hooks/useSelectField';
import type { HeaderSwitcherProps } from '../interfaces/header.interface';

import '../styles/FormComponents.css';
import '../styles/Header.css';

// Lista compacta de sucursales: mismo menú que SelectField, con trigger a la altura de los íconos.
const HeaderSwitcher = ({ value, options, onChange }: HeaderSwitcherProps) => {
    const { isOpen, dropdownRef, menuRef, menuPosition, handleSelect, toggle } = useSelectField({
        name: 'sucursalSwitcher', value, options, onChange: (e) => onChange(String(e.target.value)),
    });

    const selectedLabel = options.find((option) => option.value === value)?.label ?? 'Sucursal';

    return (
        <div className={`header_switcher ${isOpen ? 'is_open' : ''}`} ref={dropdownRef}>
            <button type="button" aria-haspopup="listbox" aria-expanded={isOpen} title={selectedLabel} onClick={() => toggle()}>
                <Store size={15} strokeWidth={1.9} aria-hidden="true" />
                <span>{selectedLabel}</span>
                <ChevronDown size={14} strokeWidth={2} className="header_switcher_arrow" aria-hidden="true" />
            </button>

            {isOpen && menuPosition && createPortal(
                <div
                    ref={menuRef}
                    role="listbox"
                    className="custom_dropdown_menu header_switcher_menu"
                    style={{ position: 'fixed', top: menuPosition.top, left: menuPosition.left, width: menuPosition.width }}
                >
                    {options.map((option) => (
                        <div
                            key={option.value}
                            role="option"
                            aria-selected={option.value === value}
                            className={`custom_dropdown_item ${option.value === value ? 'selected' : ''}`}
                            title={option.label}
                            onClick={() => handleSelect(option)}
                        >
                            <span>{option.label}</span>
                        </div>
                    ))}
                </div>,
                document.body,
            )}
        </div>
    );
};

const Header = () => {
    const {
        config, user, navigation, switchSucursal, tour, replayTour,
    } = useHeader();

    if (config.visible === false) return null;

    const breadcrumbs = navigation?.breadcrumbs ?? config.breadcrumbs;
    const sucursalOptions = navigation?.sucursalOptions ?? [];

    const Icon = config.icon;
    const userName = user?.firstName || 'Mi cuenta';
    const switcher = sucursalOptions.length > 1 && (
        <HeaderSwitcher value={navigation?.sucursalPublicId ?? ''} options={sucursalOptions} onChange={switchSucursal} />
    );

    return (
        <header className={`page_header ${!config.showCard ? 'no_card' : ''}`}>
            {breadcrumbs && (
                <div className="header_top">
                    {breadcrumbs && (
                        <nav className="breadcrumb" aria-label="Breadcrumb">
                            <Link to="/" className="breadcrumb_home" aria-label="Inicio">
                                <House size={15} strokeWidth={1.8} aria-hidden="true" />
                            </Link>
                            {breadcrumbs.map((crumb, index) => (
                                <span className="breadcrumb_segment" key={`${crumb.label}-${index}`}>
                                    <ChevronRight size={15} strokeWidth={1.6} aria-hidden="true" />
                                    {crumb.path ? <Link to={crumb.path}>{crumb.label}</Link> : (
                                        <span className="breadcrumb_current" aria-current="page">{crumb.label}</span>
                                    )}
                                </span>
                            ))}
                        </nav>
                    )}

                    <div className='btn_icons'>
                        {!config.showCard && switcher}
                        {!config.showCard && config.extra}
                        {tour.activeKey && (
                            <button
                                className="icon_button"
                                data-tooltip="Guía de la página"
                                data-tour="page-tour"
                                onClick={replayTour}
                            >
                                <CircleHelp size={17} strokeWidth={1.9} />
                            </button>
                        )}
                        {/* <button
                            className="icon_button context_app"
                            data-tooltip="Documentación y pruebas"
                            onClick={() => window.location.href = '/context-app'}
                        >
                            <BookOpen size={17} strokeWidth={1.9} />
                        </button> */}

                        {config.showNotification && (
                            <button
                                className="icon_button btn_notification"
                                data-tooltip="Notificaciones"
                                onClick={config.onNotificationClick}
                            >
                                <Bell size={17} strokeWidth={2} />
                            </button>
                        )}

                        {user && (
                            <Link to="/profile" className="user_chip" aria-label={`Mi perfil: ${userName}`}>
                                <span className="user_avatar"><User size={15} strokeWidth={2} /></span>
                                <span className="user_name">{userName}</span>
                            </Link>
                        )}
                    </div>
                </div>
            )}

            {config.showCard &&
                <div className="header_main">
                    <div className="page_header_identity">
                        {Icon && <div className="header_icon center"><Icon size={21} strokeWidth={1.9} /></div>}
                        <div className="header_info">
                            {config.title && <h1>{config.title}</h1>}
                            {config.subtitle && <p>{config.subtitle}</p>}
                        </div>
                    </div>

                    {(switcher || config.extra) && (
                        <div className="header_main_actions">
                            {switcher}
                            {config.extra}
                        </div>
                    )}
                </div>
            }
        </header>
    );
};

export { Header };
export default Header;
