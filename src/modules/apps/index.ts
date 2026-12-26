/**
 * Маленькія «праграмы» на стале (Сапёр, пасьянсы): адкрытыя вокны, іх парадак і кнопкі на панэлі задач.
 * Свой мінімальны store праз useSyncExternalStore, каб не цягнуць праграмы ў redux. Спіс праграм — ./catalog.
 */
import { useSyncExternalStore } from 'react';

import type { AppId } from './catalog';

export type { AppId } from './catalog';
export { APPS, APP_IDS, findApp } from './catalog';
export type AppState = 'open' | 'minimized';

export interface AppsSnapshot {
    states: Partial<Record<AppId, AppState>>;
    /** Парадак вокнаў: апошняе — наверсе */
    order: AppId[];
}

const EMPTY: AppsSnapshot = { states: {}, order: [] };
let snapshot: AppsSnapshot = EMPTY;
const listeners = new Set<() => void>();

const emit = (
    states: AppsSnapshot['states'],
    order: AppId[] = snapshot.order,
) => {
    snapshot = { states, order };
    listeners.forEach((listener) => listener());
};

const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
};

const raise = (id: AppId) => [
    ...snapshot.order.filter((item) => item !== id),
    id,
];

export const openApp = (id: AppId) =>
    emit({ ...snapshot.states, [id]: 'open' }, raise(id));

/** Акно наверх (клік па акне) */
export const focusApp = (id: AppId) => {
    if (snapshot.order[snapshot.order.length - 1] !== id) {
        emit(snapshot.states, raise(id));
    }
};

export const minimizeApp = (id: AppId) =>
    emit({ ...snapshot.states, [id]: 'minimized' });

export const closeApp = (id: AppId) => {
    const states = { ...snapshot.states };
    delete states[id];
    emit(
        states,
        snapshot.order.filter((item) => item !== id),
    );
};

/** Кнопка на панэлі задач: актыўнае акно згарнуць, астатнія — паказаць наверсе */
export const toggleApp = (id: AppId) => {
    const onTop = snapshot.order[snapshot.order.length - 1] === id;
    if (snapshot.states[id] === 'open' && onTop) {
        minimizeApp(id);
    } else {
        openApp(id);
    }
};

export const useApps = () =>
    useSyncExternalStore(
        subscribe,
        () => snapshot,
        () => EMPTY,
    );
