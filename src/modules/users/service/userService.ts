import { apiService } from '../../../shared/utils/apiService';
import type { CompanyUser } from '../../companys/interfaces/company.interface';

// Usuarios de una empresa. El perfil propio y la gestión de usuarios viven en shared/service/manageUserService.
class UserService {
    static async listByCompany(companyPublicId: string): Promise<CompanyUser[]> {
        const res = await apiService.get(`/users/company/${companyPublicId}/users-for-company`);
        return res.data.data;
    }
}

export default UserService;
