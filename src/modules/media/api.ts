/**
 * Відэа і эфіры з YouTube / Twitch (бэкэнд: src/modules/media у bf_backend).
 * Серверныя хелперы без redux — для server components з ISR.
 */
import { API_URL } from '@/modules/news/api';

export type MediaPlatform = 'youtube' | 'twitch';
export type MediaTopic = 'games' | 'hardware' | 'other';

export interface MediaVideo {
    _id: string;
    videoId: string;
    channelId: string;
    channelTitle: string;
    title: string;
    url: string;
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
