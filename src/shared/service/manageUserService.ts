import { apiService } from '../utils/apiService';
import type { PaginatedResponse } from '../interfaces/pagination.interface';
import type {
    AssignmentPayload, CreateManagedUserPayload, ManagedRole, ManagedUserAssignment, ManagedUserDetail,
    UpdateManagedUserPayload, UpdateOwnProfilePayload, UserAdmin, UserDetail,
} from '../interfaces/user.interface';

// Gestión de usuarios: por rol (/users/manage/:role, el rol del usuario gestionado) y el propio (/users/me).
class ManageUserService {
    // Catálogo global de usuarios, paginado, con búsqueda por nombre o correo y filtros por rol y país.
    static async list(page: number, limit: number, search?: string, role?: string, countryId?: number): Promise<PaginatedResponse<UserAdmin>> {
        const res = await apiService.get('/users/manage', {
            params: { page, limit, search: search || undefined, role: role || undefined, countryId: countryId || undefined },
        });
        return { data: res.data.data, pagination: res.data.pagination };
    }

    static async getById(role: ManagedRole, publicId: string): Promise<ManagedUserDetail> {
        const res = await apiService.get(`/users/manage/${role}/${publicId}`);
        return res.data.data;
    }

    static async create(role: ManagedRole, payload: CreateManagedUserPayload): Promise<{ data: ManagedUserDetail; message: string }> {
        const res = await apiService.post(`/users/manage/${role}`, payload);
        return { data: res.data.data, message: res.data.message };
    }

    static async update(role: ManagedRole, publicId: string, payload: UpdateManagedUserPayload): Promise<{ data: ManagedUserDetail; message: string }> {
        const res = await apiService.put(`/users/manage/${role}/${publicId}`, payload);
        return { data: res.data.data, message: res.data.message };
    }

    static async getOwnProfile(): Promise<UserDetail> {
        const res = await apiService.get('/users/me');
        return res.data.data;
    }

    // Autoedición del propio perfil — sin role ni is_enabled.
    static async updateOwnProfile(payload: UpdateOwnProfilePayload): Promise<{ data: UserDetail; message: string }> {
        const res = await apiService.put('/users/me', payload);
        return { data: res.data.data, message: res.data.message };
    }

    // El dueño del tenant se reasigna a sí mismo — reemplaza todas sus empresas y sucursales.
    static async updateOwnAssignments(payload: AssignmentPayload): Promise<{ data: ManagedUserAssignment[]; message: string }> {
        const res = await apiService.put('/users/me/assignments', payload);
        return { data: res.data.data, message: res.data.message };
    }
}

export default ManageUserService;
