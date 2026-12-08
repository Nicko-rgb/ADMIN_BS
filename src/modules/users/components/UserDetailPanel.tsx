import { ArrowRight, Building2, KeyRound, MapPin, Pencil, Power, Store, Trash2, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LoadingScreen } from '../../../shared/components';
import { formatDateText } from '../../../shared/utils/formatDate';
import { formatPhone } from '../../../shared/utils/formatText';
import { DOCUMENT_TYPE_LABELS, resolveRoleLabel } from '../../../shared/utils/userConstants';
import type { UserAssignment, UserDetail, UserListItem } from '../interfaces/usersManage.interface';
import '../styles/UserDetailPanel.css';

interface UserDetailPanelProps {
    isOpen: boolean;
    onClose: () => void;
    user: UserDetail | null;
    isLoading: boolean;
    actions: { edit: boolean; permissions: boolean; status: boolean; delete: boolean };
    onEdit: (publicId: string) => void;
    onPermissions: (user: UserDetail) => void;
    onToggleStatus: (user: UserListItem) => void;
    onDelete: (user: UserListItem) => void;
}

const fullName = (person: { firstName: string | null; lastName: string | null }) =>
    [person.firstName, person.lastName].filter(Boolean).join(' ') || '—';

const Assignment = ({ entity, icon: Icon, to }: { entity: UserAssignment; icon: typeof Store; to: string }) => (
    <div className="user_panel_entity">
        <div className="user_panel_entity_title">
            <Icon size={16} aria-hidden="true" />
            <strong>{entity.name}</strong>
            <span className={`users_list_pill ${entity.assigned ? 'yes' : 'no'}`}>
                {entity.assigned ? 'Asignado' : 'Sin asignar'}
            </span>
        </div>
        <p><MapPin size={13} aria-hidden="true" />{[entity.address, entity.ubigeo].filter(Boolean).join(' · ') || '—'}</p>
        <div className="user_panel_entity_footer">
            {entity.assignedAt && <small>Desde el {formatDateText(entity.assignedAt)}</small>}
            <Link to={to} className="user_panel_more">
                Ver más<ArrowRight size={14} aria-hidden="true" />
            </Link>
        </div>
    </div>
);

export const UserDetailPanel = ({ isOpen, onClose, user, isLoading, actions, onEdit, onPermissions, onToggleStatus, onDelete }: UserDetailPanelProps) => (
    <div className={`user_panel_overlay ${isOpen ? 'is_open' : ''}`} onClick={onClose}>
        <aside
            className="user_panel"
            role="dialog"
            aria-modal="true"
            aria-label="Detalle de usuario"
            onClick={(e) => e.stopPropagation()}
        >
            <header className="user_panel_header">
                <div>
                    <h2>{user ? fullName(user) : 'Detalle de usuario'}</h2>
                    {user && <p>{user.email ?? '—'}</p>}
                </div>
                <button type="button" className="user_panel_close" onClick={onClose} aria-label="Cerrar">
                    <X size={18} />
                </button>
            </header>

            <div className="user_panel_body">
                {isLoading && <LoadingScreen size="sm" />}

                {user && (
                    <>
                        <div className="user_panel_chips">
                            {user.role && <span className={`users_list_pill ${user.role}`}>{resolveRoleLabel(user.role, user.roleLabel)}</span>}
                            <span className={`status_badge ${user.isEnabled ? 'active' : 'inactive'}`}>
                                {user.isEnabled ? 'Activo' : 'Inactivo'}
                            </span>
                        </div>

                        <section>
                            <h3>Datos</h3>
                            <dl>
                                <dt>Tipo de documento</dt>
                                <dd>{user.documentType ? DOCUMENT_TYPE_LABELS[user.documentType] : '—'}</dd>
                                <dt>N° de documento</dt>
                                <dd>{user.documentNumber ?? '—'}</dd>
                                <dt>Teléfono</dt>
                                <dd>{formatPhone(user.country?.phoneCode, user.phone) || '—'}</dd>
                                <dt>País</dt>
                                <dd>{user.country?.name ?? '—'}</dd>
                            </dl>
                        </section>

                        <section>
                            <h3>Registro</h3>
                            <dl>
                                <dt>Creado el</dt>
                                <dd>{formatDateText(user.createdAt)}</dd>
                                <dt>Creado por</dt>
                                <dd>{user.createdBy ? fullName(user.createdBy) : 'Registro inicial del sistema'}</dd>
                                {user.createdBy?.email && (
                                    <>
                                        <dt>Correo del creador</dt>
                                        <dd>{user.createdBy.email}</dd>
                                    </>
                                )}
                            </dl>
                        </section>

                        {user.tenantId && (
                            <section>
                                <h3>Empresas y sucursales</h3>
                                {user.companies.length === 0 && <p className="user_panel_empty">Sin asignaciones</p>}
                                {user.companies.map((company) => (
                                    <div key={company.publicId} className="user_panel_company">
                                        <Assignment entity={company} icon={Building2} to={`/company/${company.publicId}`} />
                                        {company.sucursales.length > 0 && (
                                            <div className="user_panel_sucursales">
                                                {company.sucursales.map((sucursal) => (
                                                    <Assignment key={sucursal.publicId} entity={sucursal} icon={Store} to={`/company/sucursal/${sucursal.publicId}`} />
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </section>
                        )}
                    </>
                )}
            </div>

            {user && Object.values(actions).some(Boolean) && (
                <footer className="user_panel_footer">
                    {actions.edit && (
                        <button type="button" className="user_panel_action edit" onClick={() => onEdit(user.publicId)}>
                            <Pencil size={15} />Editar
                        </button>
                    )}
                    {actions.status && (
                        <button type="button" className={`user_panel_action ${user.isEnabled ? 'disable' : 'enable'}`} onClick={() => onToggleStatus(user)}>
                            <Power size={15} />{user.isEnabled ? 'Inhabilitar' : 'Habilitar'}
                        </button>
                    )}
                    {actions.permissions && (
                        <button type="button" className="user_panel_action permissions" onClick={() => onPermissions(user)}>
                            <KeyRound size={15} />Permisos
                        </button>
                    )}
                    {actions.delete && (
                        <button type="button" className="user_panel_action delete" onClick={() => onDelete(user)}>
                            <Trash2 size={15} />Eliminar
                        </button>
                    )}
                </footer>
            )}
        </aside>
    </div>
);

export default UserDetailPanel;
