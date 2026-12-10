import { useCallback, useEffect, useRef } from 'react';
import { driver } from 'driver.js';
import type { DestroyReason, Driver, DriveStep } from 'driver.js';
import { useHeaderStore } from '../store/headerStore';
import type { PageTourStep } from '../interfaces/header.interface';
import 'driver.js/dist/driver.css';
import '../styles/PageTour.css';

const START_DELAY_MS = 400;
const COMPLETE_REASONS: DestroyReason[] = ['done', 'close', 'escape'];

const toSelector = (target: string) => `[data-tour="${target}"]`;

// Recorta el desenfoque del overlay con la forma de su path, para no difuminar el elemento resaltado.
const syncOverlayClip = () => {
    const overlay = document.querySelector<SVGSVGElement>('svg.driver-overlay');
    const shape = overlay?.querySelector('path')?.getAttribute('d');
    if (overlay && shape) overlay.style.clipPath = `path(evenodd, "${shape.replace(/\s+/g, ' ')}")`;
};

const toDriveStep = (step: PageTourStep): DriveStep => ({
    element: step.target ? toSelector(step.target) : undefined,
    popover: { title: step.title, description: step.description, side: step.side },
});

/**
 * Tour de la página con driver.js: consulta al backend si el usuario ya lo completó y, si no, arranca cuando `ready`.
 * Omite los pasos sin elemento en pantalla; al terminarlo o cerrarlo lo registra como completado.
 * Publica `pageKey` en el header para mostrar el botón que lo relanza.
 */
export const usePageTour = (pageKey: string, steps: PageTourStep[], ready: boolean) => {
    const shouldShow = useHeaderStore((state) => state.tour.completed[pageKey] === false || state.tour.replayKey === pageKey);
    const loadTour = useHeaderStore((state) => state.loadTour);
    const finishTour = useHeaderStore((state) => state.finishTour);
    const setTourKey = useHeaderStore((state) => state.setTourKey);
    const clearTourKey = useHeaderStore((state) => state.clearTourKey);
    const tourRef = useRef<Driver | null>(null);
    const overlayObserverRef = useRef<MutationObserver | null>(null);

    const startTour = useCallback(() => {
        tourRef.current?.destroy();
        const visibleSteps = steps.filter((step) => !step.target || document.querySelector(toSelector(step.target)));
        if (visibleSteps.length === 0) return;

        const tour = driver({
            steps: visibleSteps.map(toDriveStep),
            showProgress: true,
            progressText: '{{current}} de {{total}}',
            nextBtnText: 'Siguiente',
            prevBtnText: 'Anterior',
            doneBtnText: 'Aceptar',
            popoverClass: 'page_tour',
            overlayColor: 'var(--overlay)',
            overlayOpacity: 1,
            stagePadding: 6,
            stageRadius: 8,
            overlayClickBehavior: 'none',
            onDestroyed: (_element, _step, { reason }) => {
                tourRef.current = null;
                overlayObserverRef.current?.disconnect();
                overlayObserverRef.current = null;
                void finishTour(pageKey, !!reason && COMPLETE_REASONS.includes(reason));
            },
        });
        tourRef.current = tour;
        overlayObserverRef.current?.disconnect();
        overlayObserverRef.current = new MutationObserver(syncOverlayClip);
        overlayObserverRef.current.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['d'] });
        tour.drive();
        syncOverlayClip();
    }, [pageKey, steps, finishTour]);

    useEffect(() => {
        setTourKey(pageKey);
        return () => clearTourKey(pageKey);
    }, [pageKey, setTourKey, clearTourKey]);

    useEffect(() => {
        void loadTour(pageKey);
    }, [pageKey, loadTour]);

    useEffect(() => {
        if (!ready || !shouldShow) return;
        const timer = window.setTimeout(startTour, START_DELAY_MS);
        return () => window.clearTimeout(timer);
    }, [ready, shouldShow, startTour]);

    useEffect(() => () => tourRef.current?.destroy(), []);
};
