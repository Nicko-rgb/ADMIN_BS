import { apiService } from '../../../shared/utils/apiService';
import type { UserDetail } from '../../../shared/interfaces/user.interface';

class UserService {
    static async getOwnProfile(): Promise<UserDetail> {
        const res = await apiService.get('/users/me');
        return res.data.data;
    }
}

export default UserService;
