import { BellRing, Building2, CalendarCheck, Clock, CreditCard, KeyRound, LayoutGrid, Settings, Users, Wallet } from 'lucide-react';
import type { SupportCard, SupportFaqGroup, SupportTopic } from '../interfaces/support.interface';

export const SUPPORT_EMAIL = 'soporte@redepor.com';
export const SUPPORT_WHATSAPP = { number: '51925075598', display: '+51 925 075 598' };
export const SUPPORT_HOURS = 'Lunes a sábado, de 8:00 a. m. a 8:00 p. m. (hora de Perú)';
export const SUPPORT_WHATSAPP_URL = `https://wa.me/${SUPPORT_WHATSAPP.number}?text=${encodeURIComponent('Hola, necesito ayuda con Booking Sport.')}`;

export const SUPPORT_TOPIC_LABELS: Record<SupportTopic, string> = {
    billing: 'Pagos y facturación',
    setup: 'Configuración de mi empresa',
    account: 'Cuenta y acceso',
    bookings: 'Reservas',
    other: 'Otro tema',
};

export const SUPPORT_FEATURES: SupportCard[] = [
    { icon: CalendarCheck, title: 'Reservas en línea 24/7', description: 'Tus clientes ven la disponibilidad real de tus espacios y reservan a cualquier hora, sin llamadas ni mensajes.' },
    { icon: Building2, title: 'Sucursales y espacios', description: 'Administra todas tus sedes con sus canchas, losas o salas desde un solo panel.' },
    { icon: Clock, title: 'Horarios y tarifas', description: 'Define cuándo atiende cada espacio y cuánto cuesta cada turno.' },
    { icon: CreditCard, title: 'Pagos con MercadoPago', description: 'Cobros en línea seguros: los datos de tarjeta se ingresan en MercadoPago y nunca pasan por Booking Sport.' },
    { icon: Users, title: 'Tu equipo con permisos', description: 'Crea administradores y empleados con acceso solo a las sedes y funciones que necesitan.' },
    { icon: BellRing, title: 'Avisos automáticos', description: 'Confirmaciones y avisos por correo para ti y tus clientes, sin trabajo manual.' },
];

export const SUPPORT_STEPS: SupportCard[] = [
    { icon: Wallet, title: 'Activa tu suscripción', description: 'Paga tu plan con el link que te enviamos por correo. Tu empresa se activa apenas se confirma el primer cobro.' },
    { icon: Building2, title: 'Crea tu sucursal', description: 'Registra tu sede con su dirección y datos de contacto.' },
    { icon: LayoutGrid, title: 'Agrega tus espacios', description: 'Canchas, losas o salas que tus clientes podrán reservar.' },
    { icon: Clock, title: 'Configura horarios y precios', description: 'Indica los días y horas de atención de cada espacio y el precio de cada turno.' },
    { icon: Users, title: 'Suma a tu equipo', description: 'Desde Usuarios, crea a tus administradores y empleados y asígnales sus sedes.' },
    { icon: CalendarCheck, title: 'Recibe reservas', description: 'Tus clientes reservan en línea y tú lo ves todo en Reservas.' },
];

export const SUPPORT_TOPICS: SupportCard[] = [
    { icon: Wallet, title: SUPPORT_TOPIC_LABELS.billing, description: 'Activación, renovación, tarjeta, facturas y cancelación de tu plan.' },
    { icon: Settings, title: SUPPORT_TOPIC_LABELS.setup, description: 'Sucursales, espacios, horarios, precios y límites de tu plan.' },
    { icon: KeyRound, title: SUPPORT_TOPIC_LABELS.account, description: 'Inicio de sesión, contraseña, datos de perfil y usuarios de tu equipo.' },
    { icon: CalendarCheck, title: SUPPORT_TOPIC_LABELS.bookings, description: 'Cómo reservan tus clientes y dónde ver y seguir cada reserva.' },
];

export const SUPPORT_FAQS: SupportFaqGroup[] = [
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
