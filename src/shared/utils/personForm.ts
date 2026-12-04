import { requiredErrors } from './formErrors';
import type { PersonPayload, PersonFormErrors, PersonForm, PersonUpdatePayload } from '../interfaces/personForm.interface';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_NAME_LENGTH = 2;
const MIN_PASSWORD_LENGTH = 8;

export const EMPTY_PERSON_FORM: PersonForm = {
    first_name: '',
    last_name: '',
    date_birth: '',
    phone: '',
    email: '',
    password: '',
    country_id: 0,
    document_type: '',
    document_number: '',
};

const PERSON_REQUIRED_FIELDS: (keyof PersonForm)[] = [
    'first_name', 'last_name', 'phone', 'email', 'password', 'country_id', 'document_type', 'document_number',
];

export const validatePersonForm = (form: PersonForm, withPassword = true): PersonFormErrors => {
    const required = PERSON_REQUIRED_FIELDS.filter((field) => withPassword || field !== 'password');
    const errors: PersonFormErrors = requiredErrors(form, required);

    if (!errors.first_name && form.first_name.trim().length < MIN_NAME_LENGTH) errors.first_name = `Mínimo ${MIN_NAME_LENGTH} caracteres`;
    if (!errors.last_name && form.last_name.trim().length < MIN_NAME_LENGTH) errors.last_name = `Mínimo ${MIN_NAME_LENGTH} caracteres`;
    if (!errors.email && !EMAIL_PATTERN.test(form.email.trim())) errors.email = 'Correo inválido';
    if (withPassword && !errors.password && form.password.length < MIN_PASSWORD_LENGTH) errors.password = `Mínimo ${MIN_PASSWORD_LENGTH} caracteres`;

    return errors;
};

export const toPersonPayload = (form: PersonForm): PersonPayload => ({
    first_name: form.first_name.trim(),
    last_name: form.last_name.trim(),
    date_birth: form.date_birth || null,
    phone: form.phone.trim(),
    email: form.email.trim(),
    password: form.password,
    country_id: form.country_id,
    document_type: form.document_type || null,
    document_number: form.document_number.trim(),
});

// Payload de edición, sin contraseña.
export const toPersonUpdatePayload = (form: PersonForm): PersonUpdatePayload => {
    const payload: Partial<PersonPayload> = toPersonPayload(form);
    delete payload.password;
    return payload as PersonUpdatePayload;
};
