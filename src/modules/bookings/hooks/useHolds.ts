import { useCallback, useEffect, useRef, useState } from 'react';
import BookingService from '../service/bookingService';
import { handleApiError } from '../../../shared/utils/errorHandler';
import toast from '../../../shared/utils/toast';
import { bookingRangeKey } from '../store/bookingStore';
import { holdKey, isHoldActive } from '../utils/calendarHolds';
import type { BookingDateRange } from '../interfaces/booking.interface';
import type { HoldData } from '../interfaces/hold.interface';

const EMPTY_HOLDS: HoldData[] = [];

// Holds activos del espacio en el rango visible y cómo actualizarlos. Sin espacio no consulta.
export const useHolds = (spacePublicId: string | null, { start_date, end_date }: BookingDateRange) => {
    const key = bookingRangeKey(spacePublicId, { start_date, end_date });
    const [loaded, setLoaded] = useState<{ key: string; holds: HoldData[] }>({ key: '', holds: EMPTY_HOLDS });
    const controllerRef = useRef<AbortController | null>(null);
    const holds = loaded.key === key ? loaded.holds : EMPTY_HOLDS;

    const loadHolds = useCallback(() => {
        controllerRef.current?.abort();
        if (!spacePublicId) return;
        const controller = new AbortController();
        controllerRef.current = controller;
        BookingService.listHolds(spacePublicId, { start_date, end_date }, controller.signal)
            .then((holds) => { if (!controller.signal.aborted) setLoaded({ key, holds }); })
            .catch((error) => { if (!controller.signal.aborted) toast.error(handleApiError(error)); });
    }, [spacePublicId, start_date, end_date, key]);

    useEffect(() => {
        loadHolds();
        return () => controllerRef.current?.abort();
    }, [loadHolds]);

    const updateHolds = useCallback((updater: (current: HoldData[]) => HoldData[]) => setLoaded(
        (current) => (current.key === key ? { key, holds: updater(current.holds) } : current),
    ), [key]);

    const upsertHold = (hold: HoldData) => updateHolds(
        (current) => [...current.filter((item) => holdKey(item) !== holdKey(hold)), hold],
    );
    const removeHold = (hold: HoldData) => updateHolds(
        (current) => current.filter((item) => holdKey(item) !== holdKey(hold)),
    );

    // Quita los holds al llegar su vencimiento.
    useEffect(() => {
        if (holds.length === 0) return;
        const nextExpiration = Math.min(...holds.map((hold) => Date.parse(hold.expiresAt)));
        const timer = setTimeout(() => updateHolds((current) => current.filter(isHoldActive)), Math.max(0, nextExpiration - Date.now()));
        return () => clearTimeout(timer);
    }, [holds, updateHolds]);

    return { holds, loadHolds, upsertHold, removeHold };
};
