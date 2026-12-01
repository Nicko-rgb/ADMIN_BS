import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

export interface HeaderSectionProps {
    title: string;
    subtitle: string;
    icon: LucideIcon;
    extra?: ReactNode;
    className?: string;
}
