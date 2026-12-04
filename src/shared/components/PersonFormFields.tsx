import { IdCard, UserPlus } from 'lucide-react';
import { InputField, SelectField, FormSection, FormRow } from './FormComponents';
import { DOCUMENT_TYPE_OPTIONS } from '../utils/userConstants';
import type { DocumentType } from '../interfaces/user.interface';
import type { PersonFormErrors, PersonForm as PersonFormData } from '../interfaces/personForm.interface';

interface PersonFormFieldsProps {
    form: PersonFormData;
    setField: <K extends keyof PersonFormData>(name: K, value: PersonFormData[K]) => void;
    errors: PersonFormErrors;
    countryOptions: { value: number; label: string }[];
    phoneCode?: string;
    withPassword?: boolean;
}

// Campos de datos personales y acceso de un usuario.
export const PersonFormFields = ({ form, setField, errors, countryOptions, phoneCode, withPassword = true }: PersonFormFieldsProps) => (
    <>
        <FormSection title="Datos personales" icon={UserPlus}>
            <FormRow>
                <InputField name="first_name" label="Nombres" value={form.first_name} onChange={(e) => setField('first_name', e.target.value)} required textOnly maxLength={100} error={errors.first_name} />
                <InputField name="last_name" label="Apellidos" value={form.last_name} onChange={(e) => setField('last_name', e.target.value)} required textOnly maxLength={100} error={errors.last_name} />
            </FormRow>
            <FormRow>
                <InputField name="date_birth" type="date" label="Fecha de nacimiento (opcional)" value={form.date_birth} onChange={(e) => setField('date_birth', e.target.value)} error={errors.date_birth} />
                <InputField name="phone" label="Teléfono celular" isPhone phoneCode={phoneCode} value={form.phone} onChange={(e) => setField('phone', e.target.value)} required numberOnly="integer" maxLength={20} error={errors.phone} />
            </FormRow>
        </FormSection>

        <FormSection title="Acceso y contacto" icon={IdCard}>
            <FormRow>
                <InputField name="email" label="Correo" type="email" value={form.email} onChange={(e) => setField('email', e.target.value)} required error={errors.email} />
                {withPassword && <InputField name="password" label="Contraseña" type="password" autoComplete="new-password" value={form.password} onChange={(e) => setField('password', e.target.value)} required maxLength={100} error={errors.password} />}
            </FormRow>
            <FormRow>
                <SelectField name="country_id" label="País" value={form.country_id || ''} onChange={(e) => setField('country_id', Number(e.target.value))} options={countryOptions} required error={errors.country_id} />
                <SelectField name="document_type" label="Tipo de documento" value={form.document_type} onChange={(e) => setField('document_type', e.target.value as DocumentType)} options={DOCUMENT_TYPE_OPTIONS} required error={errors.document_type} />
                <InputField name="document_number" label="Número de documento" value={form.document_number} onChange={(e) => setField('document_number', e.target.value)} required numberOnly={form.document_type === 'IDENTITY_CARD' ? 'integer' : false} maxLength={50} error={errors.document_number} />
            </FormRow>
        </FormSection>
    </>
);

export default PersonFormFields;
