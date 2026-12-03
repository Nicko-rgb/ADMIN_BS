import { apiService } from '../../../shared/utils/apiService';
import type { CompanyUser } from '../../companys/interfaces/company.interface';
import type { UserDetail } from '../../../shared/interfaces/user.interface';

class UserService {
    static async listByCompany(companyPublicId: string): Promise<CompanyUser[]> {
        const res = await apiService.get(`/users/company/${companyPublicId}/users-for-company`);
        return res.data.data;
    }

    static async getOwnProfile(): Promise<UserDetail> {
        const res = await apiService.get('/users/me');
        return res.data.data;
    }
}

export default UserService;
