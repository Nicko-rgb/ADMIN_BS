import { KeyRound, UploadCloud, X } from 'lucide-react';
import { Button, CheckboxField, FormActions, FormSection, LoadingScreen, Modal } from '../../../shared/components';
import { MODULE_LABELS } from '../../system/utils/permissionConstants';
import type { AssignablePermission, PermissionsTarget } from '../interfaces/userPermissions.interface';
import '../styles/UserPermissionsModal.css';

interface UserPermissionsModalProps {
    isOpen: boolean;
    onClose: () => void;
    user: PermissionsTarget | null;
    catalog: AssignablePermission[];
    isLoading: boolean;
    isSaving: boolean;
    selectedKeys: string[];
    onToggle: (key: string) => void;
    onSave: () => void;
}

// Catálogo agrupado por módulo y, dentro de cada uno, por grupo funcional.
const groupCatalog = (catalog: AssignablePermission[]) => {
    const modules = new Map<AssignablePermission['module'], Map<string, AssignablePermission[]>>();
    catalog.forEach((permission) => {
        const groups = modules.get(permission.module) ?? new Map<string, AssignablePermission[]>();
        groups.set(permission.groupName, [...(groups.get(permission.groupName) ?? []), permission]);
        modules.set(permission.module, groups);
    });
    return [...modules].map(([module, groups]) => ({ module, groups: [...groups] }));
};

export const UserPermissionsModal = ({ isOpen, onClose, user, catalog, isLoading, isSaving, selectedKeys, onToggle, onSave }: UserPermissionsModalProps) => (
    <Modal
        isOpen={isOpen}
        onClose={onClose}
        isLoading={isSaving}
        title={`Permisos de ${[user?.firstName, user?.lastName].filter(Boolean).join(' ') || 'usuario'}`}
        description="Permisos repartibles para este usuario."
        icon={KeyRound}
        size="lg"
    >
        <div className="user_permissions">
            {isLoading ? <LoadingScreen size="sm" message="Cargando permisos..." /> : (
                <>
                    {catalog.length === 0 && <p className="user_permissions_empty">No hay permisos disponibles</p>}
                    {groupCatalog(catalog).map(({ module, groups }) => (
                        <FormSection key={module} title={MODULE_LABELS[module] ?? module}>
                            {groups.map(([groupName, permissions]) => (
                                <div key={groupName} className="user_permissions_group">
                                    <h4>{groupName}</h4>
                                    <ul>
                                        {permissions.map((permission) => (
                                            <li key={permission.key} title={permission.description ?? undefined}>
                                                <CheckboxField
                                                    name={permission.key}
                                                    label={permission.label}
                                                    checked={selectedKeys.includes(permission.key)}
                                                    onChange={() => onToggle(permission.key)}
                                                />
                                                <small>{permission.key}</small>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </FormSection>
                    ))}

                    <FormActions>
                        <Button text="Cerrar" icon={X} color="secondary" onClick={onClose} disabled={isSaving} />
                        <Button text="Guardar" icon={UploadCloud} onClick={onSave} loading={isSaving} disabled={catalog.length === 0} />
                    </FormActions>
                </>
            )}
        </div>
    </Modal>
);

export default UserPermissionsModal;
