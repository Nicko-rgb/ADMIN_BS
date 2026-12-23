/** Horario ocupado tal como llega en los eventos del socket, sin datos del cliente. */
export interface BookingSlot {
    date: string;
    startTime: string;
    endTime: string;
}

/** Horario que un cliente está reservando en el portal. */
export interface HoldData extends BookingSlot {
    type: 'HOLD';
    expiresAt: string;
}

export interface PositionedHold {
    hold: HoldData;
    top: number;
    height: number;
}
