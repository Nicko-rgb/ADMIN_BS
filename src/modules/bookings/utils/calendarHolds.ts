import type { TimeRange } from '../interfaces/booking.interface';
import type { BookingSlot, HoldData, PositionedHold } from '../interfaces/hold.interface';
import { toClosingMinutes, toMinutes } from '../../../shared/utils/formatDate';

export const holdKey = (hold: BookingSlot): string => `${hold.date}|${hold.startTime}|${hold.endTime}`;

export const isHoldActive = (hold: HoldData): boolean => Date.parse(hold.expiresAt) > Date.now();

// Posición de los holds de un día sobre el eje de la grilla, en porcentajes.
export const positionDayHolds = (holds: HoldData[], date: string, axis: TimeRange): PositionedHold[] => {
    const duration = axis.end - axis.start;
    return holds.filter((hold) => hold.date === date).map((hold) => {
        const start = Math.max(axis.start, toMinutes(hold.startTime));
        const end = Math.min(axis.end, toClosingMinutes(hold.endTime));
        return { hold, top: (start - axis.start) / duration * 100, height: (end - start) / duration * 100 };
    }).filter((item) => item.height > 0);
};
