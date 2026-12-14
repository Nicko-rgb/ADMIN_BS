import { Link } from 'react-router-dom';
import { CirclePlay, Moon, ShieldUser, Sun } from 'lucide-react';
import { GradientWaves } from '../../../shared/components';
import { useDocumentTitle } from '../../../shared/store/headerStore';
import { toWhatsAppUrl } from '../../../shared/utils/contact';
import { useLoginPage } from '../hooks/useLoginPage';
import LoginForm from '../components/LoginForm';
import PasswordFoget from '../components/PasswordFoget';
import '../styles/LoginPage.css';

const NAV_LINKS = [
    { to: '/soporte', label: 'Soporte' },
    { to: '/politicas', label: 'Políticas' },
    { to: '/precios', label: 'Precios' },
];

const DEMO_URL = toWhatsAppUrl('Hola, quiero solicitar una demo de Booking Sport.');

// Vista de inicio de sesión del panel admin — formulario sobre fondo animado.
const LoginPage = () => {
    const { isForgotOpen, toggleForgot, isDark, toggleTheme } = useLoginPage();

    useDocumentTitle('Login');

    return (
        <div className="login_page">
            <GradientWaves className="login_background" />

            <header className="login_navbar">
                <Link to="/auth/login" className="navbar_logo" title="Booking Sport Plataforma">
                    <span className="logo_mark">BS</span>
                    <span className="logo_text">Plataforma</span>
                </Link>

                <nav className="navbar_links">
                    {NAV_LINKS.map(({ to, label }) => <Link key={to} to={to}>{label}</Link>)}
                    <a href={DEMO_URL} target="_blank" rel="noopener noreferrer" className="navbar_demo">
                        <CirclePlay size={16} />
                        Demo
                    </a>
                    <button
                        type="button"
                        className="navbar_theme"
                        onClick={toggleTheme}
                        aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
                        title={isDark ? 'Modo claro' : 'Modo oscuro'}
                    >
                        {isDark ? <Sun size={18} /> : <Moon size={18} />}
                    </button>
                </nav>
            </header>

            <div className="login_layout">
                <section className="login_card">
                    <header className="login_brand">
                        <span className="brand_icon">
                            <ShieldUser />
                        </span>
                        <span className="brand_name">BS Plataforma</span>
                    </header>

                    <div className="login_heading">
                        <h1>Bienvenido</h1>
                        <p>Ingresa tus credenciales para acceder.</p>
                    </div>

                    <LoginForm onForgotPassword={toggleForgot} />

                    <p className="login_footer">Administración de Booking Sport Plataforma</p>
                </section>

                <section className="login_hero">
                    <span className="hero_badge">Booking Sport Plataforma</span>
                    <h2>
                        Tu negocio deportivo, <span className="hero_highlight">siempre en movimiento.</span>
                    </h2>
                    <p>Gestiona empresas, sucursales, usuarios y planes desde un solo panel.</p>
                </section>
            </div>

            <p className="login_copyright">
                © {new Date().getFullYear()} Booking Sport Plataforma. Todos los derechos reservados.
            </p>

            <PasswordFoget isOpen={isForgotOpen} onClose={toggleForgot} />
        </div>
    );
};

export default LoginPage;
