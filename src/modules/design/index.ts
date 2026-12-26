/**
 * Выгляд сайта: «рэтра» (па змаўчанні) або «класічны» (плоскі, як першая версія сайта).
 * Не залежыць ад светлай/цёмнай тэмы. Клас `design-classic` на <body> выстаўляе
 * скрыпт у src/app/layout.tsx яшчэ да рэндэру, таму выгляд не мільгае.
 */
import { useSyncExternalStore } from 'react';

export type DesignStyle = 'retro' | 'classic';

export const DESIGN_STORAGE_KEY = 'design-style';
export const DESIGN_CLASSIC_CLASS = 'design-classic';

const listeners = new Set<() => void>();

const read = (): DesignStyle =>
    typeof document !== 'undefined' && document.body.classList.contains(DESIGN_CLASSIC_CLASS) ? 'classic' : 'retro';

export const setDesignStyle = (style: DesignStyle) => {
    document.body.classList.toggle(DESIGN_CLASSIC_CLASS, style === 'classic');
    try {
        localStorage.setItem(DESIGN_STORAGE_KEY, style);
    } catch {
        // прыватны рэжым: выгляд працуе да перазагрузкі
    }
    listeners.forEach((listener) => listener());
};

export const toggleDesignStyle = () => setDesignStyle(read() === 'classic' ? 'retro' : 'classic');

const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
};

export const useDesignStyle = () => useSyncExternalStore(subscribe, read, () => 'retro' as DesignStyle);
