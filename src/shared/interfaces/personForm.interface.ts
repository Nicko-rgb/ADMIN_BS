import type { DocumentType } from './user.interface';
import type { FormErrors } from '../utils/formErrors';

export interface PersonForm {
    first_name: string;
    last_name: string;
    date_birth: string;
    phone: string;
    email: string;
    password: string;
    country_id: number;
    document_type: DocumentType | '';
    document_number: string;
}

export type PersonFormErrors = FormErrors<PersonForm>;

export interface PersonPayload extends Omit<PersonForm, 'date_birth' | 'document_type'> {
    date_birth: string | null;
    document_type: DocumentType | null;
}

export type PersonUpdatePayload = Omit<PersonPayload, 'password'>;
