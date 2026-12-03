import { apiService } from '../../../shared/utils/apiService';
import type { AssignablePermission } from '../interfaces/userPermissions.interface';

class UserPermissionsService {
    static async listAssignable(): Promise<AssignablePermission[]> {
        const res = await apiService.get('/system/permissions/assignable');
        return res.data.data;
    }

    static async getUserKeys(publicId: string): Promise<string[]> {
        const res = await apiService.get(`/users/${publicId}/permissions`);
        return res.data.data.keys;
    }
}

export default UserPermissionsService;
