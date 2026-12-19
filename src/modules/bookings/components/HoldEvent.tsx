import type { CSSProperties } from 'react';
import type { HoldData } from '../interfaces/hold.interface';
import '../styles/HoldEvent.css';

interface HoldEventProps {
    hold: HoldData;
    style: CSSProperties;
}

// Horario que un cliente está reservando en este momento desde el portal.
export const HoldEvent = ({ hold, style }: HoldEventProps) => {
    const hours = `${hold.startTime}–${hold.endTime}`;

    return (
        <div className="calendar_hold" style={style} role="img" aria-label={`Reservando: ${hold.date}, ${hours}`} title={`Reservando · ${hours}`}>
            <span className="calendar_hold_time">{hours}</span>
            <strong className="calendar_hold_label">Reservando…</strong>
        </div>
    );
};
