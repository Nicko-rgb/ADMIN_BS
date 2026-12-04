import { useRef, useState } from 'react';
import UserPermissionsService from '../service/userPermissionsService';
import { handleApiError } from '../../../shared/utils/errorHandler';
import toast from '../../../shared/utils/toast';
import type { AssignablePermission, PermissionsTarget } from '../interfaces/userPermissions.interface';

// Modal de permisos de un usuario: catálogo repartible y los permisos que ya tiene.
const useUserPermissions = () => {
    const [isPermissionsOpen, setIsPermissionsOpen] = useState(false);
    const [target, setTarget] = useState<PermissionsTarget | null>(null);
    const [catalog, setCatalog] = useState<AssignablePermission[]>([]);
    const [isLoadingCatalog, setIsLoadingCatalog] = useState(false);
    const [isSavingPermissions, setIsSavingPermissions] = useState(false);
    const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
    const requestId = useRef(0);

    const openPermissions = async (user: PermissionsTarget) => {
        const id = ++requestId.current;
        setTarget(user);
        setCatalog([]);
        setSelectedKeys([]);
        setIsPermissionsOpen(true);
        setIsLoadingCatalog(true);
        try {
            const [assignable, userKeys] = await Promise.all([
                UserPermissionsService.listAssignable(),
                UserPermissionsService.getUserKeys(user.publicId),
            ]);
            if (id === requestId.current) {
                setCatalog(assignable);
                setSelectedKeys(userKeys);
            }
        } catch (err) {
            if (id !== requestId.current) return;
            toast.error(handleApiError(err));
            setIsPermissionsOpen(false);
        } finally {
            if (id === requestId.current) setIsLoadingCatalog(false);
        }
    };

    const closePermissions = () => setIsPermissionsOpen(false);

    const togglePermission = (key: string) => {
        setSelectedKeys((prev) => prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]);
    };

    const savePermissions = async () => {
        if (!target) return;
        // Solo viajan las keys del catálogo repartible; el resto lo conserva el backend.
        const editable = new Set(catalog.map((permission) => permission.key));
        setIsSavingPermissions(true);
        try {
            const res = await UserPermissionsService.replacePermissions(target.publicId, selectedKeys.filter((key) => editable.has(key)));
            toast.success(res.message);
            closePermissions();
        } catch (err) {
            toast.error(handleApiError(err));
        } finally {
            setIsSavingPermissions(false);
        }
    };

    return {
        isPermissionsOpen, target, catalog, isLoadingCatalog, isSavingPermissions,
        openPermissions, closePermissions, selectedKeys, togglePermission, savePermissions,
    };
};

export default useUserPermissions;
