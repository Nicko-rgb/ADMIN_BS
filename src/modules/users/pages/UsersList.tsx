import { Eye, KeyRound, MoreVertical, Pencil, Plus, Search, Trash2, Users } from 'lucide-react';
import { Button, InputField, SelectField, Table, TableImage } from '../../../shared/components';
import type { TableColumn } from '../../../shared/components';
import { usePageHeader } from '../../../shared/store/headerStore';
import { usePermission } from '../../../shared/hooks/usePermission';
import { formatPhone } from '../../../shared/utils/formatText';
import { DOCUMENT_TYPE_LABELS, ROLE_LABELS } from '../../../shared/utils/userConstants';
import useUsersList from '../hooks/useUsersList';
import useUserPermissions from '../hooks/useUserPermissions';
import UserPermissionsModal from '../components/UserPermissionsModal';
import UserDetailPanel from '../components/UserDetailPanel';
import SystemUserModal from '../components/SystemUserModal';
import type { UserListItem } from '../interfaces/usersManage.interface';
import '../styles/UsersList.css';

const columns: TableColumn<UserListItem>[] = [
    { key: 'firstName', header: 'Nombres', render: (row) => `${row.firstName}, ${row.lastName}` || '—' },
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
            <span className={`users_list_pill ${row.role}`}>{ROLE_LABELS[row.role] ?? row.role}</span>
        ) : '—'
    },
    {
        key: 'isTenant', header: 'Empresa', render: (row) => (
            <span className={`users_list_pill ${row.isTenant ? 'yes' : 'no'}`}>{row.isTenant ? 'Sí' : 'No'}</span>
        )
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
        users, isLoading, pagination, setPage,
        search, setSearch,
        countryFilter, changeCountry, countryOptions,
        isDetailOpen, detail, isLoadingDetail, openDetail, closeDetail,
        isFormOpen, editing, openCreate, openEdit, closeForm,
        form, setField, formErrors, phoneCode,
        isSaving, handleSave,
    } = useUsersList();

    const {
        isPermissionsOpen, target, catalog, isLoadingCatalog,
        openPermissions, closePermissions, selectedKeys, togglePermission,
    } = useUserPermissions();
    const can = usePermission();

    const tableColumns: TableColumn<UserListItem>[] = [
        ...columns,
        {
            key: 'actions', header: '', render: (row) => (
                <div className="user_actions">
                    <button type="button" className="user_actions_trigger" aria-label="Acciones" aria-haspopup="menu">
                        <MoreVertical size={18} />
                    </button>

                    <div className="user_actions_menu" role="menu">
                        <button
                            type="button"
                            role="menuitem"
                            className="user_actions_item edit"
                            onClick={(e) => { e.currentTarget.blur(); openEdit(row.publicId); }}
                        >
                            <Pencil size={15} />Editar
                        </button>
                        <button
                            type="button"
                            role="menuitem"
                            className="user_actions_item view"
                            onClick={(e) => { e.currentTarget.blur(); openDetail(row.publicId); }}
                        >
                            <Eye size={15} />Ver
                        </button>
                        <button type="button" role="menuitem" className="user_actions_item delete">
                            <Trash2 size={15} />Eliminar
                        </button>
                        <button
                            type="button"
                            role="menuitem"
                            className="user_actions_item permissions"
                            onClick={(e) => { e.currentTarget.blur(); openPermissions(row); }}
                        >
                            <KeyRound size={15} />Permisos
                        </button>
                    </div>
                </div>
            )
        },
    ];

    usePageHeader({
        title: 'Usuarios',
        subtitle: 'Todos los usuarios del sistema',
        icon: Users,
        breadcrumbs: [{ label: 'Usuarios' }],
        documentTitle: 'Usuarios',
        extra: can('system.full_access') ? (
            <Button text='Nuevo Usuario' icon={Plus} onClick={openCreate} />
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

            <SystemUserModal
                mode={editing ? 'edit' : 'register'}
                role={editing?.role ?? null}
                isOpen={isFormOpen}
                onClose={closeForm}
                onSubmit={handleSave}
                isSaving={isSaving}
                form={form}
                setField={setField}
                errors={formErrors}
                countryOptions={countryOptions}
                phoneCode={phoneCode}
            />

            <UserDetailPanel
                isOpen={isDetailOpen}
                onClose={closeDetail}
                user={detail}
                isLoading={isLoadingDetail}
                onEdit={(publicId) => { closeDetail(); openEdit(publicId); }}
                onPermissions={(user) => { closeDetail(); openPermissions(user); }}
            />

            <UserPermissionsModal
                isOpen={isPermissionsOpen}
                onClose={closePermissions}
                user={target}
                catalog={catalog}
                isLoading={isLoadingCatalog}
                selectedKeys={selectedKeys}
                onToggle={togglePermission}
            />
        </div>
    );
};

export default UsersList;
