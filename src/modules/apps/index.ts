/**
 * Маленькія «праграмы» на стале (напрыклад, «Сапёр»): адкрытыя вокны і іх кнопкі на панэлі задач.
 * Свой мінімальны store праз useSyncExternalStore, каб не цягнуць праграмы ў redux.
 */
import { useSyncExternalStore } from 'react';

export type AppId = 'saper';
export type AppState = 'open' | 'minimized';

type Apps = Partial<Record<AppId, AppState>>;

let apps: Apps = {};
const listeners = new Set<() => void>();

const emit = (next: Apps) => {
    apps = next;
    listeners.forEach((listener) => listener());
};

const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
};

export const openApp = (id: AppId) => emit({ ...apps, [id]: 'open' });

export const minimizeApp = (id: AppId) => emit({ ...apps, [id]: 'minimized' });

export const closeApp = (id: AppId) => {
    const next = { ...apps };
    delete next[id];
    emit(next);
};

/** Кнопка на панэлі задач: згарнуць або разгарнуць */
export const toggleApp = (id: AppId) => (apps[id] === 'open' ? minimizeApp(id) : openApp(id));

const EMPTY: Apps = {};

export const useApps = () =>
    useSyncExternalStore(
        subscribe,
        () => apps,
        () => EMPTY,
    );
