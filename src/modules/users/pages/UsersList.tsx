import { Eye, KeyRound, MoreVertical, Pencil, Plus, Power, Search, Trash2, Users, X } from 'lucide-react';
import { Button, Dialog, InputField, SelectField, Table, TableImage } from '../../../shared/components';
import type { TableColumn } from '../../../shared/components';
import { usePageHeader } from '../../../shared/store/headerStore';
import { formatPhone } from '../../../shared/utils/formatText';
import { DOCUMENT_TYPE_LABELS, resolveRoleLabel } from '../../../shared/utils/userConstants';
import useUsersList from '../hooks/useUsersList';
import useUserForm from '../hooks/useUserForm';
import useUserPermissions from '../hooks/useUserPermissions';
import UserPermissionsModal from '../components/UserPermissionsModal';
import UserDetailPanel from '../components/UserDetailPanel';
import UserFormModal from '../components/UserFormModal';
import type { UserListItem } from '../interfaces/usersManage.interface';
import '../styles/UsersList.css';

const NO_ACTIONS = { edit: false, permissions: false, status: false, delete: false };

const fullName = (user: Pick<UserListItem, 'firstName' | 'lastName'>) =>
    [user.firstName, user.lastName].filter(Boolean).join(' ') || '—';

const columns: TableColumn<UserListItem>[] = [
    { key: 'firstName', header: 'Nombres', render: (row) => fullName(row) },
    { key: 'email', header: 'Correo', render: (row) => row.email || '—' },
    { key: 'documentType', header: 'Tipo doc.', render: (row) => row.documentType ? DOCUMENT_TYPE_LABELS[row.documentType] : '—' },
    { key: 'documentNumber', header: 'N° documento', render: (row) => row.documentNumber || '—' },
    { key: 'phone', header: 'Teléfono', render: (row) => formatPhone(row.country?.phoneCode, row.phone) || '—' },
    {
        key: 'country', header: 'País', render: (row) => row.country ? (
            <div className="table_cell_media">
                <TableImage src={row.country.flagUrl} alt={row.country.name} />
                <span>{row.country.name}</span>
            </div>
        ) : '—'
    },
    {
        key: 'role', header: 'Rol', render: (row) => row.role ? (
            <span className={`users_list_pill ${row.role}`}>{resolveRoleLabel(row.role, row.roleLabel)}</span>
        ) : '—'
    },
    {
        key: 'isEnabled', header: 'Estado', render: (row) => (
            <span className={`status_badge ${row.isEnabled ? 'active' : 'inactive'}`}>
                {row.isEnabled ? 'Activo' : 'Inactivo'}
            </span>
        )
    },
];

const UsersList = () => {
    const {
        users, isLoading, pagination, setPage, reload,
        search, setSearch,
        countryFilter, changeCountry, countryOptions, countries,
        tenantFilter, clearTenantFilter, canClearTenantFilter,
        canCreate, actionsFor,
        isDetailOpen, detail, isLoadingDetail, openDetail, closeDetail,
        statusTarget, isSavingStatus, askToggleStatus, cancelToggleStatus, confirmToggleStatus,
        deleteTarget, isDeleting, askDelete, cancelDelete, confirmDelete,
    } = useUsersList();

    const userForm = useUserForm({ tenantFilter, countries, onSaved: reload });

    const {
        isPermissionsOpen, target, catalog, isLoadingCatalog, isSavingPermissions,
        openPermissions, closePermissions, selectedKeys, togglePermission, savePermissions,
    } = useUserPermissions();

    const tableColumns: TableColumn<UserListItem>[] = [
        ...columns,
        {
            key: 'actions', header: '', render: (row) => {
                const actions = actionsFor(row);
                return (
                    <div className="user_actions">
                        <button type="button" className="user_actions_trigger" aria-label="Acciones" aria-haspopup="menu">
                            <MoreVertical size={18} />
                        </button>

                        <div className="user_actions_menu" role="menu">
                            <button type="button" role="menuitem" className="user_actions_item view" onClick={(e) => { e.currentTarget.blur(); openDetail(row.publicId); }}>
                                <Eye size={15} />Ver
                            </button>
                            {actions.edit && (
                                <button type="button" role="menuitem" className="user_actions_item edit" onClick={(e) => { e.currentTarget.blur(); userForm.openEdit(row.publicId); }}>
                                    <Pencil size={15} />Editar
                                </button>
                            )}
                            {actions.permissions && (
                                <button type="button" role="menuitem" className="user_actions_item permissions" onClick={(e) => { e.currentTarget.blur(); openPermissions(row); }}>
                                    <KeyRound size={15} />Permisos
                                </button>
                            )}
                            {actions.status && (
                                <button type="button" role="menuitem" className={`user_actions_item ${row.isEnabled ? 'disable' : 'enable'}`} onClick={(e) => { e.currentTarget.blur(); askToggleStatus(row); }}>
                                    <Power size={15} />{row.isEnabled ? 'Inhabilitar' : 'Habilitar'}
                                </button>
                            )}
                            {actions.delete && (
                                <button type="button" role="menuitem" className="user_actions_item delete" onClick={(e) => { e.currentTarget.blur(); askDelete(row); }}>
                                    <Trash2 size={15} />Eliminar
                                </button>
                            )}
                        </div>
                    </div>
                );
            }
        },
    ];

    usePageHeader({
        title: 'Usuarios',
        subtitle: 'Usuarios dentro de tu alcance',
        icon: Users,
        breadcrumbs: [{ label: 'Usuarios' }],
        documentTitle: 'Usuarios',
        extra: canCreate ? (
            <Button text='Nuevo Usuario' icon={Plus} onClick={userForm.openCreate} />
        ) : undefined,
    });

    return (
        <div className="users_list_page">
            <div className="users_list_toolbar">
                <div className="users_list_search">
                    <InputField
                        label="Buscar"
                        name="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Nombres o apellidos..."
                        icon={Search}
                        maxLength={150}
                    />
                </div>
                <div className="users_list_filter">
                    <SelectField
                        label="País"
                        name="countryFilter"
                        value={countryFilter}
                        onChange={(e) => changeCountry(String(e.target.value))}
                        options={countryOptions}
                        showDefaultOption
                    />
                </div>
                {canClearTenantFilter && (
                    <Button text="Quitar filtro de empresa" icon={X} color="secondary" onClick={clearTenantFilter} />
                )}
            </div>

            <Table
                columns={tableColumns}
                data={users}
                keyExtractor={(row) => row.publicId}
                isLoading={isLoading}
                emptyMessage="No se encontraron usuarios"
                pagination={pagination}
                onPageChange={setPage}
            />

            <UserFormModal
                isEdit={Boolean(userForm.editing)}
                isOpen={userForm.isFormOpen}
                isLoading={userForm.isLoadingForm}
                isSaving={userForm.isSaving}
                onClose={userForm.closeForm}
                onSubmit={userForm.handleSave}
                form={userForm.form}
                setField={userForm.setField}
                setRole={userForm.setRole}
                errors={userForm.errors}
                countryOptions={countryOptions}
                phoneCode={userForm.phoneCode}
                roleOptions={userForm.roleOptions}
                noRolesMessage={userForm.noRolesMessage}
                isPlatformUser={userForm.isPlatformUser}
                needsEntities={userForm.needsEntities}
                entities={userForm.entities}
                onToggleEntity={userForm.toggleEntity}
            />

            <UserDetailPanel
                isOpen={isDetailOpen}
                onClose={closeDetail}
                user={detail}
                isLoading={isLoadingDetail}
                actions={detail ? actionsFor(detail) : NO_ACTIONS}
                onEdit={(publicId) => { closeDetail(); userForm.openEdit(publicId); }}
                onPermissions={(user) => { closeDetail(); openPermissions(user); }}
                onToggleStatus={askToggleStatus}
                onDelete={askDelete}
            />

            <UserPermissionsModal
                isOpen={isPermissionsOpen}
                onClose={closePermissions}
                user={target}
                catalog={catalog}
                isLoading={isLoadingCatalog}
                isSaving={isSavingPermissions}
                selectedKeys={selectedKeys}
                onToggle={togglePermission}
                onSave={savePermissions}
            />

            <Dialog
                isOpen={Boolean(statusTarget)}
                isLoading={isSavingStatus}
                onClose={cancelToggleStatus}
                variant={statusTarget?.isEnabled ? 'danger' : 'primary'}
                title={statusTarget?.isEnabled ? 'Inhabilitar usuario' : 'Habilitar usuario'}
                description={statusTarget?.isEnabled
                    ? `${statusTarget ? fullName(statusTarget) : ''} perderá el acceso al panel hasta que se lo vuelva a habilitar.`
                    : `${statusTarget ? fullName(statusTarget) : ''} recuperará el acceso con sus permisos actuales.`}
                primaryAction={{ label: statusTarget?.isEnabled ? 'Inhabilitar' : 'Habilitar', onClick: confirmToggleStatus, icon: Power }}
                secondaryAction={{ label: 'Cancelar', onClick: cancelToggleStatus }}
            />

            <Dialog
                isOpen={Boolean(deleteTarget)}
                isLoading={isDeleting}
                onClose={cancelDelete}
                variant="danger"
                title="Eliminar usuario"
                description={`${deleteTarget ? fullName(deleteTarget) : ''} dejará de existir en el panel: pierde el acceso, sus asignaciones y permisos, y su correo queda libre para un nuevo registro. Su historial de reservas y pagos se conserva.`}
                primaryAction={{ label: 'Eliminar', onClick: confirmDelete, icon: Trash2 }}
                secondaryAction={{ label: 'Cancelar', onClick: cancelDelete }}
            />
        </div>
    );
};

export default UsersList;
