import { useCallback, useEffect, useRef } from 'react';
import { driver } from 'driver.js';
import type { Driver, DriveStep } from 'driver.js';
import { usePageTourStore } from '../store/pageTourStore';
import type { PageTourStep } from '../interfaces/pageTour.interface';
import 'driver.js/dist/driver.css';
import '../styles/PageTour.css';

const START_DELAY_MS = 400;

const toSelector = (target: string) => `[data-tour="${target}"]`;

const toDriveStep = (step: PageTourStep): DriveStep => ({
    element: step.target ? toSelector(step.target) : undefined,
    popover: { title: step.title, description: step.description, side: step.side },
});

/**
 * Tour de la página con driver.js: arranca solo cuando `ready` y el usuario no lo completó.
 * Omite los pasos cuyo elemento no está en pantalla; al terminarlo o cerrarlo queda completado.
 */
export const usePageTour = (pageKey: string, steps: PageTourStep[], ready: boolean) => {
    const isCompleted = usePageTourStore((state) => state.completed[pageKey] === true);
    const markCompleted = usePageTourStore((state) => state.markCompleted);
    const tourRef = useRef<Driver | null>(null);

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
            onDestroyed: (_element, _step, { reason }) => {
                tourRef.current = null;
                if (reason !== 'api' && reason !== 'replaced') markCompleted(pageKey);
            },
        });
        tourRef.current = tour;
        tour.drive();
    }, [pageKey, steps, markCompleted]);

    useEffect(() => {
        if (!ready || isCompleted) return;
        const timer = window.setTimeout(startTour, START_DELAY_MS);
        return () => window.clearTimeout(timer);
    }, [ready, isCompleted, startTour]);

    useEffect(() => () => tourRef.current?.destroy(), []);

    return { startTour };
};
