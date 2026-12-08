import { useState } from 'react';
import type { ComponentType, FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
    ArrowRight, BellRing, Building2, CalendarCheck, ChevronDown, Clock, CreditCard, Headset,
    KeyRound, LayoutGrid, Mail, Send, Settings, ShieldCheck, Users, Wallet,
} from 'lucide-react';
import { Button, GradientWaves, InputField, SelectField, TextAreaField } from '../components';
import { useDocumentTitle } from '../store/headerStore';
import { REQUIRED_MESSAGE } from '../utils/forms';
import '../styles/SupportPage.css';

type SupportTopic = 'billing' | 'setup' | 'account' | 'bookings' | 'other';

interface SupportContactForm {
    name: string;
    email: string;
    companyName: string;
    topic: SupportTopic | '';
    message: string;
}

type SupportContactErrors = Partial<Record<keyof SupportContactForm, string>>;

interface SupportCard {
    icon: ComponentType<{ size?: number }>;
    title: string;
    description: string;
}

interface SupportFaqGroup {
    topic: SupportTopic;
    title: string;
    items: { question: string; answer: string }[];
}

const SUPPORT_EMAIL = 'soporte@redepor.com';
const SUPPORT_WHATSAPP = { number: '51925075598', display: '+51 925 075 598' };
const SUPPORT_HOURS = 'Lunes a sábado, de 8:00 a. m. a 8:00 p. m. (hora de Perú)';
const SUPPORT_WHATSAPP_URL = `https://wa.me/${SUPPORT_WHATSAPP.number}?text=${encodeURIComponent('Hola, necesito ayuda con Booking Sport.')}`;

// Colores de las olas de fondo por tema: el horizonte coincide con --surface de cada modo.
const SUPPORT_WAVE_COLORS = {
    light: { horizonColor: '#ffffff', waveColor: '#2e7d5f', crestColor: '#86cfb0' },
    dark: { horizonColor: '#181818', waveColor: '#1e735b', crestColor: '#45b491' },
};

const SUPPORT_TOPIC_LABELS: Record<SupportTopic, string> = {
    billing: 'Pagos y facturación',
    setup: 'Configuración de mi empresa',
    account: 'Cuenta y acceso',
    bookings: 'Reservas',
    other: 'Otro tema',
};

const SUPPORT_FEATURES: SupportCard[] = [
    { icon: CalendarCheck, title: 'Reservas en línea 24/7', description: 'Tus clientes ven la disponibilidad real de tus espacios y reservan a cualquier hora, sin llamadas ni mensajes.' },
    { icon: Building2, title: 'Sucursales y espacios', description: 'Administra todas tus sedes con sus canchas, losas o salas desde un solo panel.' },
    { icon: Clock, title: 'Horarios y tarifas', description: 'Define cuándo atiende cada espacio y cuánto cuesta cada turno.' },
    { icon: CreditCard, title: 'Pagos con MercadoPago', description: 'Cobros en línea seguros: los datos de tarjeta se ingresan en MercadoPago y nunca pasan por Booking Sport.' },
    { icon: Users, title: 'Tu equipo con permisos', description: 'Crea administradores y empleados con acceso solo a las sedes y funciones que necesitan.' },
    { icon: BellRing, title: 'Avisos automáticos', description: 'Confirmaciones y avisos por correo para ti y tus clientes, sin trabajo manual.' },
];

const SUPPORT_STEPS: SupportCard[] = [
    { icon: Wallet, title: 'Activa tu suscripción', description: 'Paga tu plan con el link que te enviamos por correo. Tu empresa se activa apenas se confirma el primer cobro.' },
    { icon: Building2, title: 'Crea tu sucursal', description: 'Registra tu sede con su dirección y datos de contacto.' },
    { icon: LayoutGrid, title: 'Agrega tus espacios', description: 'Canchas, losas o salas que tus clientes podrán reservar.' },
    { icon: Clock, title: 'Configura horarios y precios', description: 'Indica los días y horas de atención de cada espacio y el precio de cada turno.' },
    { icon: Users, title: 'Suma a tu equipo', description: 'Desde Usuarios, crea a tus administradores y empleados y asígnales sus sedes.' },
    { icon: CalendarCheck, title: 'Recibe reservas', description: 'Tus clientes reservan en línea y tú lo ves todo en Reservas.' },
];

const SUPPORT_TOPICS: SupportCard[] = [
    { icon: Wallet, title: SUPPORT_TOPIC_LABELS.billing, description: 'Activación, renovación, tarjeta, facturas y cancelación de tu plan.' },
    { icon: Settings, title: SUPPORT_TOPIC_LABELS.setup, description: 'Sucursales, espacios, horarios, precios y límites de tu plan.' },
    { icon: KeyRound, title: SUPPORT_TOPIC_LABELS.account, description: 'Inicio de sesión, contraseña, datos de perfil y usuarios de tu equipo.' },
    { icon: CalendarCheck, title: SUPPORT_TOPIC_LABELS.bookings, description: 'Cómo reservan tus clientes y dónde ver y seguir cada reserva.' },
];

const SUPPORT_FAQS: SupportFaqGroup[] = [
    {
        topic: 'billing',
        title: SUPPORT_TOPIC_LABELS.billing,
        items: [
            { question: '¿Cómo activo mi suscripción?', answer: 'Al registrar tu empresa te enviamos un link de pago de MercadoPago a tu correo. Al autorizarlo se hace el primer cobro y tu empresa queda activa automáticamente.' },
            { question: 'Ya pagué y mi suscripción sigue pendiente, ¿qué hago?', answer: 'MercadoPago puede tardar unos minutos en confirmarnos el cobro. Recarga la página de Facturación en un momento. No vuelvas a pagar: ya tenemos tu autorización. Si pasa más de una hora, escríbenos con el correo de tu cuenta.' },
            { question: 'Mi link de pago venció, ¿cómo pido otro?', answer: 'Entra a Facturación y usa "Adquirir plan" para elegir tu plan y recibir un link nuevo. Si tu link sigue vigente, usa "Reenviar link de pago".' },
            { question: '¿Cómo se renueva mi plan?', answer: 'Se cobra automáticamente a tu tarjeta cada mes o cada año, según el período que elegiste. Cada cobro aparece en Facturación.' },
            { question: '¿Cómo cambio la tarjeta de cobro?', answer: 'En Facturación, sección Medio de pago. El próximo cobro se hará con la tarjeta nueva.' },
            { question: '¿Qué pasa si cancelo mi plan?', answer: 'Tu plan sigue vigente hasta el fin del período que ya pagaste y después no se te vuelve a cobrar. Puedes reactivarlo desde Facturación.' },
        ],
    },
    {
        topic: 'setup',
        title: SUPPORT_TOPIC_LABELS.setup,
        items: [
            { question: '¿Por dónde empiezo?', answer: 'Sigue los primeros pasos de esta página: crea tu sucursal, agrega tus espacios, configura horarios y precios, y suma a tu equipo.' },
            { question: '¿Puedo tener varias sucursales?', answer: 'Sí. La cantidad de sucursales y espacios depende de tu plan; revisa tus límites en la sección Uso.' },
            { question: '¿Puedo cambiar de plan?', answer: 'Sí. Escríbenos y te ayudamos a elegir el plan que se ajusta al tamaño de tu negocio.' },
        ],
    },
    {
        topic: 'account',
        title: SUPPORT_TOPIC_LABELS.account,
        items: [
            { question: 'Olvidé mi contraseña', answer: 'En la pantalla de inicio de sesión elige "¿Olvidaste tu contraseña?" y te enviaremos un enlace a tu correo para crear una nueva.' },
            { question: 'No puedo ingresar a mi cuenta', answer: 'Revisa que estés usando el correo con el que te registraron. Si tu usuario fue desactivado, pídele al administrador de tu empresa que lo active; si eres el dueño, escríbenos.' },
            { question: '¿Cómo agrego a alguien de mi equipo?', answer: 'En Usuarios, elige "Nuevo usuario", asígnale un rol (administrador o empleado) y las sedes a las que tendrá acceso.' },
        ],
    },
    {
        topic: 'bookings',
        title: SUPPORT_TOPIC_LABELS.bookings,
        items: [
            { question: '¿Cómo reservan mis clientes?', answer: 'Desde la app de reservas de Booking Sport eligen tu sede, el espacio y un horario disponible.' },
            { question: '¿Dónde veo las reservas de mi negocio?', answer: 'En la sección Reservas del panel, filtradas por sucursal y con el estado de cada una.' },
        ],
    },
];

const TOPIC_OPTIONS = Object.entries(SUPPORT_TOPIC_LABELS).map(([value, label]) => ({ value, label }));
const EMPTY_FORM: SupportContactForm = { name: '', email: '', companyName: '', topic: '', message: '' };
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validate = (form: SupportContactForm): SupportContactErrors => ({
    ...(!form.name.trim() && { name: REQUIRED_MESSAGE }),
    ...(!EMAIL_PATTERN.test(form.email.trim()) && { email: 'Ingresa un correo válido' }),
    ...(!form.topic && { topic: 'Elige un tema' }),
    ...(form.message.trim().length < 10 && { message: 'Cuéntanos un poco más (mínimo 10 caracteres)' }),
});

// Arma el correo con los datos del formulario y lo abre en la app de correo del usuario.
const toMailtoUrl = (form: SupportContactForm): string => {
    const topic = SUPPORT_TOPIC_LABELS[form.topic as SupportTopic];
    const body = [
        `Nombre: ${form.name.trim()}`,
        `Correo: ${form.email.trim()}`,
        `Empresa: ${form.companyName.trim() || '—'}`,
        '',
        form.message.trim(),
    ].join('\n');
    return `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(`[Soporte] ${topic}`)}&body=${encodeURIComponent(body)}`;
};

const WhatsAppIcon = ({ size = 24 }: { size?: number }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
    </svg>
);

// Centro de ayuda público: qué es Booking Sport, primeros pasos, preguntas frecuentes y contacto.
const SupportPage = () => {
    useDocumentTitle('Soporte');

    const [form, setForm] = useState<SupportContactForm>(EMPTY_FORM);
    const [errors, setErrors] = useState<SupportContactErrors>({});

    const waveColors = SUPPORT_WAVE_COLORS[document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'];

    const setField = <K extends keyof SupportContactForm>(name: K, value: SupportContactForm[K]) => {
        setForm((prev) => ({ ...prev, [name]: value }));
        setErrors((prev) => ({ ...prev, [name]: undefined }));
    };

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const validation = validate(form);
        setErrors(validation);
        if (Object.keys(validation).length > 0) return;
        window.location.href = toMailtoUrl(form);
    };

    return (
        <div className="support_page">
            <GradientWaves className="support_waves" {...waveColors} speed={0.4} fogDepth={20} grainIntensity={0.03} />

            <header className="support_header">
                <div className="support_container">
                    <a href="#inicio" className="support_brand">
                        <span className="support_brand_icon"><Headset size={20} /></span>
                        <span>Booking Sport <small>Centro de ayuda</small></span>
                    </a>
                    <nav className="support_nav">
                        <a href="#primeros-pasos">Primeros pasos</a>
                        <a href="#preguntas">Preguntas frecuentes</a>
                        <a href="#contacto">Contacto</a>
                        <Link to="/auth/login" className="support_nav_login">Ir al panel <ArrowRight size={16} /></Link>
                    </nav>
                </div>
            </header>

            <main>
                <section id="inicio" className="support_hero">
                    <div className="support_container">
                        <span className="support_eyebrow">Centro de ayuda</span>
                        <h1>¿En qué podemos ayudarte?</h1>
                        <p>Encuentra respuestas sobre tu suscripción, la configuración de tu empresa y las reservas. Si no encuentras lo que buscas, nuestro equipo te atiende directamente.</p>
                        <div className="support_channels">
                            <a href={SUPPORT_WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="support_channel">
                                <span className="support_channel_icon whatsapp"><WhatsAppIcon size={22} /></span>
                                <span><strong>WhatsApp</strong>{SUPPORT_WHATSAPP.display}</span>
                            </a>
                            <a href="#contacto" className="support_channel">
                                <span className="support_channel_icon"><Mail size={22} /></span>
                                <span><strong>Correo</strong>{SUPPORT_EMAIL}</span>
                            </a>
                            <div className="support_channel">
                                <span className="support_channel_icon"><Clock size={22} /></span>
                                <span><strong>Horario de atención</strong>{SUPPORT_HOURS}</span>
                            </div>
                        </div>
                    </div>
                </section>

                <section id="nosotros" className="support_section">
                    <div className="support_container">
                        <div className="support_section_heading">
                            <span className="support_eyebrow">Quiénes somos</span>
                            <h2>Booking Sport, la plataforma de reservas deportivas</h2>
                            <p>Ayudamos a complejos deportivos, canchas y centros de entrenamiento a recibir reservas en línea y a administrar su negocio en un solo lugar: sedes, espacios, horarios, pagos y equipo.</p>
                        </div>
                        <div className="support_grid">
                            {SUPPORT_FEATURES.map(({ icon: Icon, title, description }) => (
                                <article key={title} className="support_card">
                                    <span className="support_card_icon"><Icon size={22} /></span>
                                    <h3>{title}</h3>
                                    <p>{description}</p>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>

                <section id="primeros-pasos" className="support_section">
                    <div className="support_container">
                        <div className="support_section_heading">
                            <span className="support_eyebrow">Guía de configuración</span>
                            <h2>Primeros pasos con tu empresa</h2>
                            <p>Sigue estos pasos en orden y en pocos minutos tu negocio estará listo para recibir reservas.</p>
                        </div>
                        <ol className="support_steps">
                            {SUPPORT_STEPS.map(({ icon: Icon, title, description }, index) => (
                                <li key={title} className="support_step">
                                    <span className="support_step_number">{index + 1}</span>
                                    <div>
                                        <h3><Icon size={18} />{title}</h3>
                                        <p>{description}</p>
                                    </div>
                                </li>
                            ))}
                        </ol>
                    </div>
                </section>

                <section id="temas" className="support_section">
                    <div className="support_container">
                        <div className="support_section_heading">
                            <span className="support_eyebrow">Temas de ayuda</span>
                            <h2>Explora por tema</h2>
                        </div>
                        <div className="support_grid topics">
                            {SUPPORT_TOPICS.map(({ icon: Icon, title, description }) => (
                                <a key={title} href="#preguntas" className="support_card link">
                                    <span className="support_card_icon"><Icon size={22} /></span>
                                    <h3>{title}</h3>
                                    <p>{description}</p>
                                </a>
                            ))}
                        </div>
                    </div>
                </section>

                <section id="preguntas" className="support_section">
                    <div className="support_container narrow">
                        <div className="support_section_heading">
                            <span className="support_eyebrow">Preguntas frecuentes</span>
                            <h2>Respuestas rápidas</h2>
                        </div>
                        {SUPPORT_FAQS.map((group) => (
                            <div key={group.topic} className="support_faq_group">
                                <h3>{group.title}</h3>
                                {group.items.map(({ question, answer }) => (
                                    <details key={question} className="support_faq">
                                        <summary>{question}<ChevronDown size={18} /></summary>
                                        <p>{answer}</p>
                                    </details>
                                ))}
                            </div>
                        ))}
                    </div>
                </section>

                <section id="contacto" className="support_section">
                    <div className="support_container support_contact">
                        <div className="support_contact_info">
                            <span className="support_eyebrow">Contacto directo</span>
                            <h2>¿Aún tienes dudas? Escríbenos</h2>
                            <p>Cuéntanos qué necesitas y te respondemos a tu correo. Para algo urgente, como un pago que no se refleja, escríbenos por WhatsApp.</p>
                            <ul>
                                <li><WhatsAppIcon size={18} /><a href={SUPPORT_WHATSAPP_URL} target="_blank" rel="noopener noreferrer">{SUPPORT_WHATSAPP.display}</a></li>
                                <li><Mail size={18} /><a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a></li>
                                <li><Clock size={18} />{SUPPORT_HOURS}</li>
                                <li><ShieldCheck size={18} />Nunca te pediremos tu contraseña ni los datos de tu tarjeta.</li>
                            </ul>
                        </div>

                        <form className="support_contact_form" onSubmit={handleSubmit} noValidate>
                            <InputField name="name" label="Nombre" placeholder="Tu nombre" value={form.name} onChange={(e) => setField('name', e.target.value)} error={errors.name} required />
                            <InputField type="email" name="email" label="Correo" placeholder="tu@correo.com" value={form.email} onChange={(e) => setField('email', e.target.value)} error={errors.email} required />
                            <InputField name="companyName" label="Empresa (opcional)" placeholder="Nombre de tu negocio" value={form.companyName} onChange={(e) => setField('companyName', e.target.value)} />
                            <SelectField name="topic" label="Tema" placeholder="Elige un tema" value={form.topic} onChange={(e) => setField('topic', e.target.value as typeof form.topic)} options={TOPIC_OPTIONS} error={errors.topic} required />
                            <TextAreaField name="message" label="Mensaje" placeholder="Cuéntanos en qué te ayudamos" rows={5} value={form.message} onChange={(e) => setField('message', e.target.value)} error={errors.message} required />
                            <Button text="Enviar mensaje" type="submit" icon={Send} size="lg" />
                            <p className="support_contact_hint">Se abrirá tu aplicación de correo con el mensaje listo para enviar.</p>
                        </form>
                    </div>
                </section>
            </main>

            <footer className="support_footer">
                <div className="support_container">
                    <span>© {new Date().getFullYear()} Booking Sport. Todos los derechos reservados.</span>
                    <Link to="/auth/login">Iniciar sesión</Link>
                </div>
            </footer>

            <a href={SUPPORT_WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="support_whatsapp_fab" aria-label="Escríbenos por WhatsApp">
                <WhatsAppIcon size={28} />
                <span>¿Necesitas ayuda?</span>
            </a>
        </div>
    );
};

export default SupportPage;
