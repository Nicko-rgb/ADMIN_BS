import type { ComponentType } from 'react';

export type SupportTopic = 'billing' | 'setup' | 'account' | 'bookings' | 'other';

export interface SupportContactForm {
    name: string;
    email: string;
    companyName: string;
    topic: SupportTopic | '';
    message: string;
}

export type SupportContactErrors = Partial<Record<keyof SupportContactForm, string>>;

export interface SupportCard {
    icon: ComponentType<{ size?: number }>;
    title: string;
    description: string;
}

export interface SupportFaqGroup {
    topic: SupportTopic;
    title: string;
    items: { question: string; answer: string }[];
}
