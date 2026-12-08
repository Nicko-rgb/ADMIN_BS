import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown, Clock, Headset, Mail, Send, ShieldCheck } from 'lucide-react';
import { Button, InputField, SelectField, TextAreaField } from '../components';
import useSupportPage from '../hooks/useSupportPage';
import {
    SUPPORT_EMAIL, SUPPORT_FAQS, SUPPORT_FEATURES, SUPPORT_HOURS, SUPPORT_STEPS, SUPPORT_TOPICS, SUPPORT_WHATSAPP, SUPPORT_WHATSAPP_URL,
} from '../utils/supportContent';
import '../styles/SupportPage.css';

const WhatsAppIcon = ({ size = 24 }: { size?: number }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
    </svg>
);

// Centro de ayuda público: qué es Booking Sport, primeros pasos, preguntas frecuentes y contacto.
const SupportPage = () => {
    const { form, errors, setField, topicOptions, handleSubmit } = useSupportPage();

    return (
        <div className="support_page">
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

                <section id="primeros-pasos" className="support_section muted">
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

                <section id="preguntas" className="support_section muted">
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
                            <SelectField name="topic" label="Tema" placeholder="Elige un tema" value={form.topic} onChange={(e) => setField('topic', e.target.value as typeof form.topic)} options={topicOptions} error={errors.topic} required />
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
