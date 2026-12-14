import { useState } from 'react';
import { useTheme } from '../../../shared/hooks/useTheme';

// Modal de recuperar contraseña y cambio de tema de LoginPage.
export const useLoginPage = () => {
    const [isForgotOpen, setIsForgotOpen] = useState(false);
    const { isDark, toggleTheme } = useTheme();

    const toggleForgot = () => setIsForgotOpen((prev) => !prev);

    return { isForgotOpen, toggleForgot, isDark, toggleTheme };
};
