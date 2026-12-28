/**
 * Відэа і эфіры з YouTube / Twitch (бэкэнд: src/modules/media у bf_backend).
 * Серверныя хелперы без redux — для server components з ISR.
 */
import { API_URL } from '@/modules/news/api';

export type MediaPlatform = 'youtube' | 'twitch';
export type MediaTopic = 'games' | 'hardware' | 'other';

/** other — відэа з іншага сайта: плэера няма, толькі спасылка */
export type VideoPlatform = 'youtube' | 'other';

export interface MediaVideo {
    _id: string;
    platform: VideoPlatform;
    /** YouTube: id відэа; other: адрас старонкі */
    videoId: string;
    channelId: string;
    channelTitle: string;
    title: string;
    url: string;
    /** other: можа быць пустым */
    thumbnail: string;
    publishedAt: string;
    status: 'pending' | 'approved' | 'hidden';
    pinned: boolean;
    topic: MediaTopic;
    reason?: string;
}

export interface MediaLive {
    channelId: string;
    platform: MediaPlatform;
    channelTitle: string;
    avatar?: string;
    login?: string;
    title: string;
    url: string;
    thumbnail?: string;
    viewers?: number;
    game?: string;
    startedAt?: string;
    videoId?: string;
}

export interface MediaChannel {
    _id: string;
    platform: MediaPlatform;
    externalId: string;
    login?: string;
    title: string;
    avatar?: string;
    url: string;
    trusted: boolean;
    enabled: boolean;
    topic: MediaTopic;
    lastCheckedAt?: string;
    lastError?: string | null;
}

export const MEDIA_TOPIC_LIST: { id: MediaTopic; label: string }[] = [
    { id: 'games', label: 'Гульні' },
    { id: 'hardware', label: 'Жалеза' },
    { id: 'other', label: 'Іншае' },
];

export const isMediaTopic = (value: unknown): value is MediaTopic =>
    MEDIA_TOPIC_LIST.some((topic) => topic.id === value);

export const getMediaTopicLabel = (topic: MediaTopic) =>
    MEDIA_TOPIC_LIST.find((item) => item.id === topic)?.label ?? topic;

export const platformLabel = (platform: MediaPlatform) => (platform === 'twitch' ? 'Twitch' : 'YouTube');

/** Плэер эфіру. У Twitch параметр parent абавязковы — бярэм дамен старонкі */
export const livePlayerSrc = (stream: MediaLive, hostname: string) =>
    stream.platform === 'twitch'
        ? `https://player.twitch.tv/?channel=${encodeURIComponent(stream.login ?? '')}&parent=${hostname}&autoplay=true`
        : `https://www.youtube-nocookie.com/embed/${stream.videoId}?autoplay=1`;

export const videoPlayerSrc = (videoId: string) => `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1`;

/** Старонка відэа з агульнай колькасцю — для /media */
export const fetchMediaVideosPage = async ({
    topics,
    channel,
    page = 1,
    limit = 12,
}: {
    topics?: MediaTopic[];
    channel?: string;
    page?: number;
    limit?: number;
}): Promise<{ items: MediaVideo[]; total: number }> => {
    const params = new URLSearchParams({ limit: String(limit), page: String(page) });
    if (topics?.length) {
        params.set('topic', topics.join(','));
    }
    if (channel) {
        params.set('channel', channel);
    }
    try {
        const res = await fetch(`${API_URL}/media/videos?${params}`, { next: { revalidate: 300, tags: ['media'] } });
        if (!res.ok) {
            return { items: [], total: 0 };
        }
        const data = await res.json();
        return {
            items: Array.isArray(data?.items) ? data.items : [],
            total: Number(data?.total) || 0,
        };
    } catch {
        return { items: [], total: 0 };
    }
};

export type MediaPublicChannel = Pick<MediaChannel, '_id' | 'platform' | 'login' | 'title' | 'avatar' | 'url' | 'topic'>;

export const fetchMediaChannels = async (): Promise<MediaPublicChannel[]> => {
    try {
        const res = await fetch(`${API_URL}/media/channels`, { next: { revalidate: 300, tags: ['media'] } });
        if (!res.ok) {
            return [];
        }
        const data = await res.json();
        return Array.isArray(data?.items) ? data.items : [];
    } catch {
        return [];
    }
};

export const fetchMediaVideos = async ({
    topics,
    limit = 6,
}: { topics?: MediaTopic[]; limit?: number } = {}): Promise<MediaVideo[]> => {
    const params = new URLSearchParams({ limit: String(limit) });
    if (topics?.length) {
        params.set('topic', topics.join(','));
    }
    try {
        const res = await fetch(`${API_URL}/media/videos?${params}`, { next: { revalidate: 300, tags: ['media'] } });
        if (!res.ok) {
            return [];
        }
        const data = await res.json();
        return Array.isArray(data?.items) ? data.items : [];
    } catch {
        return [];
    }
};

/** Кліенцкі запыт (без ISR): эфіры мяняюцца кожныя хвіліны */
export const fetchMediaLive = async (): Promise<MediaLive[]> => {
    try {
        const res = await fetch(`${API_URL}/media/live`, { cache: 'no-store' });
        if (!res.ok) {
            return [];
        }
        const data = await res.json();
        return Array.isArray(data?.items) ? data.items : [];
    } catch {
        return [];
    }
};
