import type { CSSProperties, KeyboardEvent, MouseEvent } from 'react';
import type { CalendarBooking, OccupancySlot } from '../interfaces/calendarBookings.interface';
import { BOOKING_STATUS_LABELS } from '../utils/calendarBookings';
import { formatMoney } from '../../../shared/utils/formatNumber';
import '../styles/CalendarEvent.css';

interface CalendarEventProps {
    slot: OccupancySlot;
    compact?: boolean;
    style?: CSSProperties;
    /** Abre el detalle de la reserva; los holds no se seleccionan. */
    onSelect?: (booking: CalendarBooking) => void;
}

/** Franja ocupada del calendario: una reserva según su estado o un hold. */
export const CalendarEvent = ({ slot, compact = false, style, onSelect }: CalendarEventProps) => {
    const booking = slot.type === 'BOOKING' ? slot : null;
    const state = booking ? booking.status.toLowerCase() : 'hold';
    const name = booking ? booking.clientName ?? 'Sin nombre' : 'Reservando…';
    const detail = booking && `${BOOKING_STATUS_LABELS[booking.status]} · ${formatMoney(booking.price, booking.currency)}`;
    const hours = `${slot.startTime}–${slot.endTime}`;
    const description = [slot.date, hours, name, detail].filter(Boolean).join(' · ');
    const isSelectable = !!booking && !!onSelect;

    // Clic dentro de la columna/celda: no debe abrir también el alta ni cambiar de día.
    const select = (event: MouseEvent | KeyboardEvent) => {
        if (!booking || !onSelect) return;
        event.stopPropagation();
        onSelect(booking);
    };

    return (
        <article
            className={`calendar_event status_${state}${compact ? ' is_compact' : ''}${isSelectable ? ' is_selectable' : ''}`}
            style={style}
            title={description}
            aria-label={description}
            tabIndex={isSelectable ? 0 : undefined}
            role={isSelectable ? 'button' : 'img'}
            onClick={select}
            onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); select(event); } }}
        >
            <span className="calendar_event_time">{compact ? slot.startTime : hours}</span>
            <strong className="calendar_event_name">{name}</strong>
            {!compact && detail && <span className="calendar_event_detail">{detail}</span>}
        </article>
    );
};

export default CalendarEvent;
