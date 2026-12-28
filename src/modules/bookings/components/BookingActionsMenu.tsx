import { useState } from 'react';
import type { FocusEvent, KeyboardEvent } from 'react';
import { EllipsisVertical } from 'lucide-react';
import type { MenuAction } from '../interfaces/createBooking.interface';
import '../styles/BookingActionsMenu.css';

interface BookingActionsMenuProps {
    label: string;
    actions: MenuAction[];
    isDisabled: boolean;
}

/** Menú de tres puntos con las acciones disponibles de una fila (reserva o movimiento). */
export const BookingActionsMenu = ({ label, actions, isDisabled }: BookingActionsMenuProps) => {
    const [isOpen, setIsOpen] = useState(false);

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
            <button type="button" className="booking_actions_trigger" aria-label={label} aria-haspopup="menu" aria-expanded={isOpen} disabled={isDisabled} onClick={() => setIsOpen((current) => !current)}>
                <EllipsisVertical size={18} />
            </button>
            {isOpen && (
                <div className="booking_actions_menu" role="menu" tabIndex={-1}>
                    {actions.map(({ text, icon: Icon, variant, onClick }) => (
                        <button key={text} type="button" role="menuitem" className={`booking_actions_item ${variant}`} disabled={isDisabled || !onClick} title={onClick ? undefined : 'Próximamente'} onClick={() => { setIsOpen(false); onClick?.(); }}>
                            <Icon size={15} />{text}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};

export default BookingActionsMenu;
