import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, ChevronDown, Maximize2, Minimize2, X } from 'lucide-react';
import { Button } from '../../../shared/components';
import type { SucursalDetail, SucursalSetupGuide } from '../interfaces/sucursal.interface';
import type { SpaceListItem } from '../interfaces/space.interface';
import '../styles/SetupGuide.css';

type SetupStepStatus = 'done' | 'pending' | 'optional';

interface SetupStep {
    key: string;
    title: string;
    description: string;
    required: boolean;
    status: SetupStepStatus;
    route: string;
}

interface SetupGuideProps {
    guide: SucursalSetupGuide;
    sucursal: SucursalDetail;
    spaces: SpaceListItem[];
    isPublished: boolean;
    onClose: () => void;
}

/**
 * Pasos para publicar la sucursal: operatividad, espacio y horarios son requeridos; redes y pagos, opcionales.
 * Cada paso lleva a la página donde se completa, con el hash que abre su modal (y tab).
 */
const buildSteps = (guide: SucursalSetupGuide, sucursal: SucursalDetail, spaces: SpaceListItem[]): SetupStep[] => {
    const base = `/company/sucursal/${sucursal.publicId}`;

    return [
        {
            key: 'operation',
            required: true,
            title: 'Configura la operatividad',
            description: 'Horario de apertura y cierre del local: es el rango en el que se pueden reservar sus espacios.',
            isDone: guide.operation,
            route: `${base}#sucursal-config-operativo`,
        },
        {
            key: 'socials',
            required: false,
            title: 'Agrega tus redes sociales',
            description: 'WhatsApp, Instagram, Facebook y más: tus clientes las ven en el portal para contactarte.',
            isDone: guide.socials,
            route: `${base}#sucursal-config-redes`,
        },
        {
            key: 'space',
            required: true,
            title: 'Crea un espacio deportivo',
            description: 'La cancha o recurso que tus clientes van a reservar.',
            isDone: guide.space,
            route: `${base}#space-register`,
        },
        {
            key: 'hours',
            required: true,
            title: 'Crea horarios y precios',
            description: 'Carga los bloques de cada día con su precio en al menos uno de tus espacios.',
            isDone: guide.businessHour,
            route: spaces[0] ? `/company/space/${spaces[0].publicId}#space-hours` : `${base}#space-register`,
        },
        {
            key: 'payments',
            required: false,
            title: 'Configura cuentas de pago',
            description: 'Tus clientes ya pueden pagar en efectivo. Agrega una cuenta manual o conecta Mercado Pago para cobrar por adelantado.',
            isDone: guide.paymentManual || guide.paymentMercadoPago,
            route: `/company/payments/config?tenant=${sucursal.tenantId}&branch=${sucursal.publicId}`,
        },
    ].map(({ isDone, ...step }) => ({ ...step, status: isDone ? 'done' : step.required ? 'pending' : 'optional' }));
};

// Guía flotante con los pasos para publicar la sucursal en el portal de reservas.
export const SetupGuide = ({ guide, sucursal, spaces, isPublished, onClose }: SetupGuideProps) => {
    const navigate = useNavigate();
    const steps = buildSteps(guide, sucursal, spaces);
    const required = steps.filter((step) => step.required);
    const requiredDone = required.filter((step) => step.status === 'done').length;

    const [isMinimized, setIsMinimized] = useState(false);
    // Paso desplegado: por defecto el primer requerido pendiente; `null` los cierra todos.
    const [selectedKey, setSelectedKey] = useState<string | null | undefined>(undefined);
    const expandedKey = selectedKey === undefined ? steps.find((step) => step.status === 'pending')?.key ?? null : selectedKey;
    const toggleStep = (stepKey: string) => setSelectedKey(expandedKey === stepKey ? null : stepKey);

    return (
        <aside className={`setup_guide ${isMinimized ? 'minimized' : ''}`} aria-label="Guía de publicación">
            <header className="guide_header">
                <div className="heading">
                    <h2>{isPublished ? 'Sucursal publicada' : 'Publica tu sucursal'}</h2>
                    <span className="count">
                        {isPublished ? 'Ya se muestra en el portal de reservas.' : `${requiredDone} de ${required.length} pasos requeridos`}
                    </span>
                </div>
                <div className="tools">
                    <button type="button" className="icon_btn center" aria-label={isMinimized ? 'Expandir' : 'Minimizar'} onClick={() => setIsMinimized(!isMinimized)}>
                        {isMinimized ? <Maximize2 size={15} /> : <Minimize2 size={15} />}
                    </button>
                    <button type="button" className="icon_btn center" aria-label="Cerrar" onClick={onClose}><X size={16} /></button>
                </div>
            </header>

            <progress className="guide_progress" value={requiredDone} max={required.length} />

            {!isMinimized && (
                <ol className="guide_steps">
                    {steps.map((step) => {
                        const isExpanded = step.key === expandedKey;
                        return (
                            <li key={step.key} className={`guide_step ${step.status} ${isExpanded ? 'expanded' : ''}`}>
                                <button type="button" className="step_row" aria-expanded={isExpanded} onClick={() => toggleStep(step.key)}>
                                    <span className="step_mark center">
                                        {step.status === 'done' && <Check size={12} strokeWidth={3} />}
                                    </span>
                                    <span className="step_title">{step.title}</span>
                                    {step.status === 'optional' && <span className="step_tag">Opcional</span>}
                                    <ChevronDown size={16} className="step_chevron" />
                                </button>
                                {isExpanded && (
                                    <div className="step_body">
                                        <p>{step.description}</p>
                                        <Button text="Ir al paso" size="sm" onClick={() => navigate(step.route)} />
                                    </div>
                                )}
                            </li>
                        );
                    })}
                </ol>
            )}
        </aside>
    );
};

export default SetupGuide;
