export type PageTourSide = 'top' | 'right' | 'bottom' | 'left';

export interface PageTourStep {
    /** Valor del atributo `data-tour` del elemento a resaltar; sin `target` el paso se muestra centrado. */
    target?: string;
    title: string;
    description: string;
    side?: PageTourSide;
}

// Pasos del tour por `page_key` de cada página de un módulo.
export type PageTourMap = Record<string, PageTourStep[]>;
