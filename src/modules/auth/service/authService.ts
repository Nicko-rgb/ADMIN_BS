import { apiService } from '../../../shared/utils/apiService';
import type { LoginAdminPayload, PasswordRequestPayload, PasswordRequestResponse, PasswordResetPayload } from '../interfaces/auth.interface';
import type { SessionInput } from '../../../shared/interfaces/session.interface';

export class AuthService {

    static async logout(): Promise<{ message: string }> {
        const res = await apiService.post('/auth/logout');
        return { message: res.data.message };
    }

    // Login del panel admin
    static async loginAdmin(payload: LoginAdminPayload): Promise<{ data: SessionInput; message: string }> {
        const res = await apiService.post('/auth/admin/login', payload);
        return { data: res.data.data, message: res.data.message };
    }

    // Envía el enlace de recuperación de contraseña (clientes y administrativos)
    static async passwordRequest(payload: PasswordRequestPayload): Promise<{ data: PasswordRequestResponse; message: string }> {
        const res = await apiService.post('/auth/password-request', payload);
        return res.data;
    }

    // Comprueba que el enlace de recuperación siga vigente, sin consumirlo
    static async passwordResetValidateToken(payload: { token: string }): Promise<{ message: string }> {
        const res = await apiService.post('/auth/reset-validate-token', payload);
        return res.data;
    }

    // Consume el enlace de recuperación (un solo uso) y guarda la nueva contraseña
    static async passwordReset(payload: PasswordResetPayload): Promise<{ message: string }> {
        const res = await apiService.post('/auth/password-reset', payload);
        return res.data;
    }
}
