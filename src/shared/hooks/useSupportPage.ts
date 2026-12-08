import { useState } from 'react';
import type { FormEvent } from 'react';
import { useDocumentTitle } from '../store/headerStore';
import { REQUIRED_MESSAGE } from '../utils/formErrors';
import { SUPPORT_EMAIL, SUPPORT_TOPIC_LABELS } from '../utils/supportContent';
import type { SupportContactErrors, SupportContactForm, SupportTopic } from '../interfaces/support.interface';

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

// Formulario de contacto de la página de soporte.
const useSupportPage = () => {
    useDocumentTitle('Soporte');

    const [form, setForm] = useState<SupportContactForm>(EMPTY_FORM);
    const [errors, setErrors] = useState<SupportContactErrors>({});

    const topicOptions = Object.entries(SUPPORT_TOPIC_LABELS).map(([value, label]) => ({ value, label }));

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

    return { form, errors, setField, topicOptions, handleSubmit };
};

export default useSupportPage;
