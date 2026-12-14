import { ArrowRight, Lock, Mail } from 'lucide-react';
import { Button, InputField } from '../../../shared/components';
import { useLogin } from '../hooks/useLogin';
import '../styles/LoginForm.css';

// Formulario de inicio de sesión, usado en LoginPage y en el modal de la landing.
const LoginForm = ({ onForgotPassword }: { onForgotPassword: () => void }) => {
    const { email, setEmail, password, setPassword, isSubmitting, handleSubmit } = useLogin();

    return (
        <form onSubmit={handleSubmit} className="login_form">
            <InputField
                type="email"
                name="email"
                label="Correo electrónico"
                placeholder="tu@correo.com"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                icon={Mail}
            />
            <InputField
                type="password"
                name="password"
                label="Contraseña"
                placeholder="••••••••"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                icon={Lock}
            />

            <button type="button" className="forgot_password" onClick={onForgotPassword}>
                ¿Olvidaste tu contraseña?
            </button>

            <Button
                text="Iniciar sesión"
                type="submit"
                size="lg"
                className="login_submit"
                disabled={isSubmitting}
                loading={isSubmitting}
                icon={ArrowRight}
                iconPosition="left"
            />
        </form>
    );
};

export default LoginForm;
