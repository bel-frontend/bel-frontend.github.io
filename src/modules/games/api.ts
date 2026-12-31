/**
 * Каталог раздзела «Гульні» (бэкэнд: src/modules/games у bf_backend).
 * Серверныя хелперы без redux — для server components з ISR.
 */
import { API_URL } from '@/modules/news/api';

export type GameKind = 'embed' | 'link';

export interface Game {
    _id: string;
    /** Раздзел — id з рэестра `sections.ts` */
    section: string;
    title: string;
    description: string;
    url: string;
    kind: GameKind;
    cover?: string;
    sourceUrl?: string;
    license?: string;
    author?: string;
    /** markdown для асобнай старонкі; у спісе не прыходзіць — там толькі hasBody */
    body?: string;
    hasBody?: boolean;
    tags: string[];
    published: boolean;
    pinned: boolean;
    createdAt: string;
}

export interface GameCover {
    url: string;
    thumb: string;
}

export interface GameDownload {
    label: string;
    url: string;
}

/** Адказ «Праверыць» у адмінцы. Чаго крыніца не паказвае, таго няма */
export interface GameCheck
    extends Partial<
        Pick<
            Game,
            | 'url'
            | 'title'
            | 'description'
            | 'cover'
            | 'sourceUrl'
            | 'license'
            | 'author'
        >
    > {
    embeddable: boolean;
    reason?: string;
    /** Пляцоўка, якую бэкэнд умее чытаць: GitHub, Flathub, Steam */
    source?: string;
    covers?: GameCover[];
    downloads?: GameDownload[];
    belarusian?: boolean;
}

export const GAMES_REVALIDATE_SECONDS = 300;

const getJson = async (path: string) => {
    try {
        const res = await fetch(`${API_URL}${path}`, {
            next: { revalidate: GAMES_REVALIDATE_SECONDS, tags: ['games'] },
        });
        return res.ok ? await res.json() : null;
    } catch {
        return null;
    }
};

export const fetchGames = async ({
    section,
}: { section?: string } = {}): Promise<Game[]> => {
    const data = await getJson(
        section ? `/games?section=${encodeURIComponent(section)}` : '/games',
    );
    return Array.isArray(data?.items) ? data.items : [];
};

export const fetchGame = async (id: string): Promise<Game | null> =>
    /^[a-f0-9]{24}$/.test(id) ? getJson(`/games/${id}`) : null;

/** Ці ёсць у запісу свая старонка на сайце (гульня ў акне або тэкст пра праект) */
export const hasOwnPage = (game: Pick<Game, 'kind' | 'body' | 'hasBody'>) =>
    game.kind === 'embed' || Boolean(game.hasBody || game.body?.trim());

export const gameHref = (
    game: Pick<Game, '_id' | 'section' | 'kind' | 'body' | 'hasBody' | 'url'>,
) => (hasOwnPage(game) ? `/games/${game.section}/${game._id}` : game.url);

export const hostOf = (url?: string) => {
    try {
        return url ? new URL(url).hostname.replace(/^www\./, '') : '';
    } catch {
        return '';
    }
};
