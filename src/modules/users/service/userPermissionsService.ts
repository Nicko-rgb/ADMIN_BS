import { apiService } from '../../../shared/utils/apiService';
import type { AssignablePermission } from '../interfaces/userPermissions.interface';

class UserPermissionsService {
    static async listAssignable(): Promise<AssignablePermission[]> {
        const res = await apiService.get('/users/permissions/assignable');
        return res.data.data;
    }

    static async getUserKeys(publicId: string): Promise<string[]> {
        const res = await apiService.get(`/users/${publicId}/permissions`);
        return res.data.data.keys;
    }

    static async replacePermissions(publicId: string, keys: string[]): Promise<{ keys: string[]; message: string }> {
        const res = await apiService.put(`/users/${publicId}/permissions`, { keys });
        return { keys: res.data.data.keys, message: res.data.message };
    }
}

export default UserPermissionsService;
