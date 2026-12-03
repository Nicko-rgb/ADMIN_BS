import { apiService } from '../../../shared/utils/apiService';
import type { PersonPayload, PersonUpdatePayload } from '../../../shared/interfaces/personForm.interface';
import type { PaginatedResponse } from '../../../shared/interfaces/pagination.interface';
import type { ListUsersParams, UserListItem, UserTree } from '../interfaces/usersManage.interface';

class UsersManageService {
    static async listAllUsers(params: ListUsersParams): Promise<PaginatedResponse<UserListItem>> {
        const res = await apiService.get('/users', { params });
        return { data: res.data.data, pagination: res.data.pagination };
    }

    static async getTree(publicId: string): Promise<UserTree> {
        const res = await apiService.get(`/users/${publicId}/tree`);
        return res.data.data;
    }

    static async updateUser(publicId: string, payload: PersonUpdatePayload): Promise<{ data: UserListItem; message: string }> {
        const res = await apiService.put(`/users/${publicId}`, payload);
        return { data: res.data.data, message: res.data.message };
    }

    static async createSystemUser(payload: PersonPayload): Promise<{ data: UserListItem; message: string }> {
        const res = await apiService.post('/users', payload);
        return { data: res.data.data, message: res.data.message };
    }
}

export default UsersManageService;
