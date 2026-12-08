import { NavLink, Outlet } from 'react-router-dom';
import { Bell, CalendarCheck, ChevronDown, LoaderCircle, LogOut, PanelLeftClose, PanelLeftOpen, ShieldUser, UserCircle } from 'lucide-react';
import { DynamicIcon } from 'lucide-react/dynamic';
import { useMenu } from '../hooks/useMenu';
import { useSessionStore } from '../store/sessionStore';
import { useAppLayout } from '../hooks/useAppLayout';
import type { MenuIconProps } from '../interfaces/menu.interface';
import { resolveLucideIconName } from '../utils/menuTree';
import { Header } from './Header';
import '../styles/AppLayout.css';

// Ítems por grupo del esqueleto mientras carga el menú.
const SKELETON_GROUPS = [2, 4, 3];

const MenuIcon = ({ name, ...props }: MenuIconProps) => {
    if (name === 'TbCalendarCheck') return <CalendarCheck {...props} />;

    const iconName = resolveLucideIconName(name);
    return iconName ? <DynamicIcon key={iconName} name={iconName} {...props} /> : null;
};

// Shell del panel admin: sidebar con el menú del usuario (agrupado, con submenús) + área de contenido con las rutas hijas.
export const AppLayout = () => {
    const { groups, isLoading, expandedKeys, toggleExpanded } = useMenu();
    const user = useSessionStore((state) => state.user);
    const { isCollapsed, toggleSidebar, isDark, toggleTheme, logout, isLoggingOut } = useAppLayout();

    // Sin usuario (sesión recién limpiada, ej. token expirado) — no hay nada que mostrar, ProtectedRoute ya está redirigiendo.
    if (!user) return null;

    return (
        <div className={`app_layout ${isCollapsed ? 'collapsed' : ''}`}>
            <section className="sidebar">
                <div className="sidebar_header">
                    <div className="brand">
                        <div className="brand_icon">
                            <ShieldUser size={24} />
                        </div>
                        <div className="brand_text">
                            <h2>APP ADMIN</h2>
                            <span>{user.role.replace('_', ' ').toUpperCase()}</span>
                        </div>
                    </div>
                    <button type="button" className="collapse_toggle" onClick={toggleSidebar}>
                        {isCollapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
                    </button>
                </div>

                <nav className="menu_list">
                    {isLoading ? (
                        <div className="menu_skeleton" aria-busy="true" aria-label="Cargando menú">
                            {SKELETON_GROUPS.map((count, groupIndex) => (
                                <div key={groupIndex} className="menu_group">
                                    <span className="skeleton_bar title" />
                                    {Array.from({ length: count }, (_, itemIndex) => (
                                        <div key={itemIndex} className="skeleton_item">
                                            <span className="skeleton_bar icon" />
                                            <span className="skeleton_bar label" />
                                        </div>
                                    ))}
                                </div>
                            ))}
                        </div>
                    ) : (
                        groups.map((group) => (
                            <div key={group.title} className="menu_group">
                                {!isCollapsed && (
                                    <span className="group_title">{group.title}</span>
                                )}

                                {group.items.map((item) => {
                                    const hasChildren = item.children.length > 0;
                                    const isExpanded = expandedKeys.has(item.key);

                                    if (hasChildren) {
                                        return (
                                            <div key={item.key} className="menu_parent">
                                                <button
                                                    type="button"
                                                    className={`menu_item ${isExpanded ? 'expanded' : ''}`}
                                                    onClick={() => toggleExpanded(item.key)}
                                                >
                                                    <MenuIcon name={item.icon} size={18} />
                                                    <span className="menu_item_label">{item.label}</span>
                                                    <ChevronDown size={14} className="menu_chevron" />
                                                </button>

                                                {isExpanded && (
                                                    <div className="menu_submenu">
                                                        {item.children.map((child) => (
                                                            <NavLink
                                                                key={child.key}
                                                                to={child.path ?? '#'}
                                                                className={({ isActive }) => `menu_item submenu_item ${isActive ? 'active' : ''}`}
                                                            >
                                                                <MenuIcon name={child.icon} size={16} />
                                                                <span className="menu_item_label">{child.label}</span>
                                                            </NavLink>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    }

                                    return (
                                        <NavLink
                                            key={item.key}
                                            to={item.path ?? '#'}
                                            className={({ isActive }) => `menu_item ${isActive ? 'active' : ''}`}
                                        >
                                            <MenuIcon name={item.icon} size={16} />
                                            <span className="menu_item_label">{item.label}</span>
                                        </NavLink>
                                    );
                                })}
                            </div>
                        ))
                    )}
                </nav>

                <div className="sidebar_footer">
                    <button className="menu_item">
                        <Bell size={16} />
                        <span className="menu_item_label">Notificaciones</span>
                    </button>
                    <NavLink to="/profile" className="menu_item">
                        <UserCircle size={16} />
                        <span className="menu_item_label">Mi Perfil</span>
                    </NavLink>

                    <div className="dark_mode_row">
                        <span className="menu_item_label">Dark Mode</span>
                        <button
                            type="button"
                            className={`theme_switch ${isDark ? 'on' : ''}`}
                            onClick={toggleTheme}
                            aria-label="Cambiar tema"
                        >
                            <span className="theme_switch_thumb" />
                        </button>
                    </div>

                    <button type="button" className="logout_btn" onClick={logout} disabled={isLoggingOut} aria-busy={isLoggingOut}>
                        {isLoggingOut ? <LoaderCircle size={16} className="logout_spinner" /> : <LogOut size={16} />}
                        <span className="menu_item_label">{isLoggingOut ? 'Cerrando sesión...' : 'Cerrar Sesión'}</span>
                    </button>
                </div>
            </section>
            <section className="app_section">
                {/* Header global: cada página lo configura con usePageHeader. */}
                <Header />
                <main className='app_main'>
                    <Outlet />
                </main>
            </section>
        </div>
    );
};

export default AppLayout;
