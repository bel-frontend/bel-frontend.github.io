/**
 * Публічныя даныя аўтараў для server components (ISR), без redux.
 * Бэкэнд: bf_backend/src/modules/authors.
 */
import { API_URL } from '@/modules/news/api';
import type { ArticleInterface } from '@/modules/artickles/types/article';
import type { PublicAuthor } from './types';

export const AUTHORS_REVALIDATE_SECONDS = 300;
export const AUTHOR_PAGE_SIZE = 12;

export const authorHref = (slug: string) => `/author/${encodeURIComponent(slug)}`;

const getJson = async (path: string) => {
    try {
        const res = await fetch(`${API_URL}${path}`, {
            next: { revalidate: AUTHORS_REVALIDATE_SECONDS, tags: ['authors'] },
        });
        return res.ok ? await res.json() : null;
    } catch {
        return null;
    }
};

export const fetchAuthor = async (slug: string): Promise<PublicAuthor | null> =>
    getJson(`/authors/${encodeURIComponent(slug)}`);

export const fetchAuthorArticles = async (
    slug: string,
    pageNum = 1,
): Promise<{ articles: ArticleInterface[]; total: number }> =>
    (await getJson(`/authors/${encodeURIComponent(slug)}/articles?pageNum=${pageNum}&pageSize=${AUTHOR_PAGE_SIZE}`)) ?? {
        articles: [],
        total: 0,
    };

export const fetchAuthorSlugs = async (): Promise<{ slug: string; updated_at?: string }[]> =>
    (await getJson('/authors-slugs'))?.items ?? [];
