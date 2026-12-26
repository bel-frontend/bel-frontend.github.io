/**
 * Каталог гульняў (бэкэнд: src/modules/games у bf_backend).
 * Серверныя хелперы без redux — для server components з ISR.
 */
import { API_URL } from '@/modules/news/api';

export type GameKind = 'embed' | 'link';

export interface Game {
    _id: string;
    title: string;
    description: string;
    url: string;
    kind: GameKind;
    cover?: string;
    sourceUrl?: string;
    license?: string;
    author?: string;
    tags: string[];
    published: boolean;
    pinned: boolean;
    createdAt: string;
}

export const GAMES_REVALIDATE_SECONDS = 300;

export const fetchGames = async (): Promise<Game[]> => {
    try {
        const res = await fetch(`${API_URL}/games`, {
            next: { revalidate: GAMES_REVALIDATE_SECONDS, tags: ['games'] },
        });
        if (!res.ok) {
            return [];
        }
        const data = await res.json();
        return Array.isArray(data?.items) ? data.items : [];
    } catch {
        return [];
    }
};

export const fetchGame = async (id: string): Promise<Game | null> => {
    if (!/^[a-f0-9]{24}$/.test(id)) {
        return null;
    }
    try {
        const res = await fetch(`${API_URL}/games/${id}`, {
            next: { revalidate: GAMES_REVALIDATE_SECONDS, tags: ['games'] },
        });
        return res.ok ? await res.json() : null;
    } catch {
        return null;
    }
};

export const hostOf = (url?: string) => {
    try {
        return url ? new URL(url).hostname.replace(/^www\./, '') : '';
    } catch {
        return '';
    }
};
