import type { PermissionModule } from '../../system/interfaces/permission.interface';

export interface AssignablePermission {
    key: string;
    label: string;
    description: string | null;
    module: PermissionModule;
    groupName: string;
}

export interface PermissionsTarget {
    publicId: string;
    firstName: string | null;
    lastName: string | null;
}
