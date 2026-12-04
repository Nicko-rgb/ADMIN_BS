import { apiService } from '../../../shared/utils/apiService';
import type { PaginatedResponse } from '../../../shared/interfaces/pagination.interface';
import type {
    AssignableEntity, CreatableRole, ListUsersParams, UserCreatePayload, UserDetail, UserListItem, UserUpdatePayload,
} from '../interfaces/usersManage.interface';

interface UserMutationResult {
    data: UserListItem;
    message: string;
}

class UsersManageService {
    static async listUsers(params: ListUsersParams): Promise<PaginatedResponse<UserListItem>> {
        const res = await apiService.get('/users', { params });
        return { data: res.data.data, pagination: res.data.pagination };
    }

    static async getDetail(publicId: string): Promise<UserDetail> {
        const res = await apiService.get(`/users/${publicId}`);
        return res.data.data;
    }

    static async listCreatableRoles(): Promise<CreatableRole[]> {
        const res = await apiService.get('/users/roles');
        return res.data.data;
    }

    static async listAssignableEntities(tenantId?: string): Promise<AssignableEntity[]> {
        const res = await apiService.get('/users/assignable-entities', { params: { tenantId } });
        return res.data.data;
    }

    static async createUser(payload: UserCreatePayload): Promise<UserMutationResult> {
        const res = await apiService.post('/users', payload);
        return { data: res.data.data, message: res.data.message };
    }

    static async updateUser(publicId: string, payload: UserUpdatePayload): Promise<UserMutationResult> {
        const res = await apiService.put(`/users/${publicId}`, payload);
        return { data: res.data.data, message: res.data.message };
    }

    static async setStatus(publicId: string, isEnabled: boolean): Promise<UserMutationResult> {
        const res = await apiService.patch(`/users/${publicId}/status`, { is_enabled: isEnabled });
        return { data: res.data.data, message: res.data.message };
    }

    static async deleteUser(publicId: string): Promise<{ message: string }> {
        const res = await apiService.delete(`/users/${publicId}`);
        return { message: res.data.message };
    }
}

export default UsersManageService;
