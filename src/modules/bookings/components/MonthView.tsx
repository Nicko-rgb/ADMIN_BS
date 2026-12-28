import { CalendarEvent } from './CalendarEvent';
import { formatLongDate } from '../../../shared/utils/formatDate';
import type { BookingCalendarMonthCell } from '../interfaces/booking.interface';
import type { CalendarBooking } from '../interfaces/calendarBookings.interface';

interface MonthViewProps {
    monthDays: string[];
    monthCells: BookingCalendarMonthCell[];
    bookingsByDate: Record<string, CalendarBooking[]>;
    onSelectDay: (date: Date) => void;
    /** Abre el detalle (y los cobros) de una reserva. */
    onSelectBooking: (booking: CalendarBooking) => void;
}

/** Vista mensual: celdas del mes con una tarjeta compacta por reserva. */
export const MonthView = ({ monthDays, monthCells, bookingsByDate, onSelectDay, onSelectBooking }: MonthViewProps) => (
    <div className="month_view">
        <div className="month_weekdays" aria-hidden="true">
            {monthDays.map((day) => <span key={day}>{day}</span>)}
        </div>
        <div className="month_days">
            {monthCells.map((cell) => (
                <div
                    key={cell.key}
                    className={`month_day${cell.inMonth ? '' : ' out'}${cell.isToday ? ' today' : ''}${cell.isSelected ? ' selected' : ''}`}
                    onClick={() => onSelectDay(cell.date)}
                    aria-label={formatLongDate(cell.date)}
                    aria-current={cell.isToday ? 'date' : undefined}
                >
                    <span className="month_num">{cell.dayNumber}</span>
                    <div className="month_bookings">
                        {(bookingsByDate[cell.key] ?? []).map((booking) => (
                            <CalendarEvent key={booking.publicId} slot={booking} compact onSelect={onSelectBooking} />
                        ))}
                    </div>
                </div>
            ))}
        </div>
    </div>
);
