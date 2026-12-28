/**
 * Публічныя рэлізы перакладаў для server components (ISR), без redux.
 * Бэкэнд: bf_backend/src/modules/translations.
 */
import { API_URL } from '@/modules/news/api';

import type { Translation } from './types';

export const TRANSLATIONS_REVALIDATE_SECONDS = 300;

export const fetchTranslations = async ({
    type,
    page = 1,
    limit = 12,
}: { type?: string; page?: number; limit?: number } = {}): Promise<{
    items: Translation[];
    total: number;
}> => {
    const params = new URLSearchParams({
        limit: String(limit),
        page: String(page),
    });
    if (type) params.set('type', type);
    try {
        const res = await fetch(`${API_URL}/translations?${params}`, {
            next: {
                revalidate: TRANSLATIONS_REVALIDATE_SECONDS,
                tags: ['translations'],
            },
        });
        const data = res.ok ? await res.json() : null;
        return {
            items: Array.isArray(data?.items) ? data.items : [],
            total: Number(data?.total) || 0,
        };
    } catch {
        return { items: [], total: 0 };
    }
};
