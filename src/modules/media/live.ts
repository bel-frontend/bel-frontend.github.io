'use client';
/**
 * Агульнае апытанне «хто ў эфіры»: адзін запыт на ўсю старонку,
 * яго чытаюць і акно «У эфіры», і пазнака LIVE на панэлі задач.
 */
import { useSyncExternalStore } from 'react';
import { MediaLive, fetchMediaLive } from './api';

const POLL_MS = 60 * 1000;
let items: MediaLive[] = [];
let timer: number | undefined;
const listeners = new Set<() => void>();

const poll = async () => {
    // фонавыя ўкладкі не апытваем
    if (typeof document !== 'undefined' && document.hidden) {
        return;
    }
    const next = await fetchMediaLive();
    if (JSON.stringify(next) !== JSON.stringify(items)) {
        items = next;
        listeners.forEach((listener) => listener());
    }
};

const subscribe = (listener: () => void) => {
    listeners.add(listener);
    if (listeners.size === 1) {
        poll();
        timer = window.setInterval(poll, POLL_MS);
        document.addEventListener('visibilitychange', poll);
    }
    return () => {
        listeners.delete(listener);
        if (!listeners.size) {
            window.clearInterval(timer);
            document.removeEventListener('visibilitychange', poll);
        }
    };
};

const EMPTY: MediaLive[] = [];

export const useLiveStreams = () =>
    useSyncExternalStore(
        subscribe,
        () => items,
        () => EMPTY,
    );
