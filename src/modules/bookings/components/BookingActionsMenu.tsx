import { useState } from 'react';
import type { FocusEvent, KeyboardEvent } from 'react';
import { CalendarCheck, CalendarX, CircleCheck, EllipsisVertical, UserX } from 'lucide-react';
import type { BookingStatus } from '../interfaces/createBooking.interface';
import '../styles/BookingActionsMenu.css';

interface BookingActionsMenuProps {
    status: BookingStatus;
    label: string;
    canConfirm: boolean;
    canReject: boolean;
    isDisabled: boolean;
    onConfirm: () => void;
    onReject: () => void;
}

/** Menú de tres puntos con los cambios de estado disponibles para una reserva. */
export const BookingActionsMenu = ({ status, label, canConfirm, canReject, isDisabled, onConfirm, onReject }: BookingActionsMenuProps) => {
    const [isOpen, setIsOpen] = useState(false);

    const actions = [
        { text: 'Confirmar', icon: CalendarCheck, variant: 'confirm', isVisible: canConfirm && status === 'PENDING', onClick: onConfirm },
        { text: 'Completada', icon: CircleCheck, variant: 'complete', isVisible: canConfirm && status === 'CONFIRMED' },
        { text: 'No asistió', icon: UserX, variant: 'no_show', isVisible: canConfirm && status === 'CONFIRMED' },
        { text: 'Rechazar reserva', icon: CalendarX, variant: 'reject', isVisible: canReject && (status === 'PENDING' || status === 'CONFIRMED'), onClick: onReject },
    ].filter((action) => action.isVisible);

    const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setIsOpen(false);
    };

    // Escape cierra solo el menú, no el panel.
    const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key !== 'Escape' || !isOpen) return;
        event.preventDefault();
        setIsOpen(false);
    };

    if (actions.length === 0) return null;

    return (
        <div className="booking_actions" onBlur={handleBlur} onKeyDown={handleKeyDown}>
            <button type="button" className="booking_actions_trigger" aria-label={`Acciones de la reserva ${label}`} aria-haspopup="menu" aria-expanded={isOpen} disabled={isDisabled} onClick={() => setIsOpen((current) => !current)}>
                <EllipsisVertical size={18} />
            </button>
            {isOpen && (
                <div className="booking_actions_menu" role="menu" tabIndex={-1}>
                    {actions.map(({ text, icon: Icon, variant, onClick }) => (
                        <button key={variant} type="button" role="menuitem" className={`booking_actions_item ${variant}`} disabled={isDisabled || !onClick} title={onClick ? undefined : 'Próximamente'} onClick={() => { setIsOpen(false); onClick?.(); }}>
                            <Icon size={15} />{text}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};

export default BookingActionsMenu;
