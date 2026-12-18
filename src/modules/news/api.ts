/**
 * Серверныя хелперы для стужкі навін (ISR праз fetch revalidate).
 * Не выкарыстоўвае redux, каб можна было выклікаць з server components.
 */

// У dev — лакальны бэкэнд (як у src/modules/saga.ts), у prod — api.bel-geek.com.
// Перавызначаецца праз NEXT_PUBLIC_API_URL.
export const API_URL =
    process.env.NEXT_PUBLIC_API_URL ??
    (process.env.NODE_ENV === 'development' ? 'http://localhost:3002' : 'https://api.bel-geek.com');
export const NEWS_REVALIDATE_SECONDS = 300;

export const NEWS_CATEGORIES = [
    { id: 'hardware', label: 'Тэхніка' },
    { id: 'software', label: 'Софт' },
    { id: 'programming', label: 'Праграмаванне' },
    { id: 'science', label: 'Навука' },
    { id: 'games', label: 'Гульні' },
    { id: 'cinema', label: 'Кіно' },
    { id: 'companies', label: 'Кампаніі' },
    { id: 'sales', label: 'Зніжкі' },
] as const;

export type NewsCategoryId = (typeof NEWS_CATEGORIES)[number]['id'];

export const getCategoryLabel = (id?: string) =>
    NEWS_CATEGORIES.find((c) => c.id === id)?.label ?? id ?? '';

export const isNewsCategory = (value?: string): value is NewsCategoryId =>
    NEWS_CATEGORIES.some((c) => c.id === value);

export interface NewsItem {
    _id: string;
    articleId: string;
    title: string;
    content: string;
    originalTitle: string;
    link: string;
    source: string;
    category: NewsCategoryId;
    imageUrl?: string;
    publishedAt: string;
    createdAt: string;
}

export interface NewsListResponse {
    items: NewsItem[];
    total: number;
    page: number;
    limit: number;
}

const EMPTY_LIST = (page: number, limit: number): NewsListResponse => ({
    items: [],
    total: 0,
    page,
    limit,
});

export const fetchNewsList = async ({
    page = 1,
    limit = 20,
    category,
}: {
    page?: number;
    limit?: number;
    category?: string;
} = {}): Promise<NewsListResponse> => {
    const params = new URLSearchParams({ page: String(page), limit: String(limit) });
    if (category && isNewsCategory(category)) {
        params.set('category', category);
    }

    try {
        const res = await fetch(`${API_URL}/news?${params}`, {
            next: { revalidate: NEWS_REVALIDATE_SECONDS, tags: ['news'] },
        });
        if (!res.ok) {
            console.warn(`fetchNewsList: ${res.status} from ${API_URL}/news`);
            return EMPTY_LIST(page, limit);
        }
        return (await res.json()) as NewsListResponse;
    } catch (error) {
        console.warn('fetchNewsList failed', error);
        return EMPTY_LIST(page, limit);
    }
};

export const fetchNewsById = async (id: string): Promise<NewsItem | null> => {
    if (!/^[a-f0-9]{24}$/i.test(id)) {
        return null;
    }
    try {
        const res = await fetch(`${API_URL}/news/${id}`, {
            next: { revalidate: NEWS_REVALIDATE_SECONDS, tags: ['news'] },
        });
        return res.ok ? ((await res.json()) as NewsItem) : null;
    } catch (error) {
        console.warn('fetchNewsById failed', error);
        return null;
    }
};

const relativeFormatter = new Intl.RelativeTimeFormat('be', { numeric: 'auto' });
const dateFormatter = new Intl.DateTimeFormat('be', { day: 'numeric', month: 'long', year: 'numeric' });

/** «2 гадзіны таму», «учора», або поўная дата для старых навін */
export const formatNewsDate = (iso: string, now: Date = new Date()) => {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) {
        return '';
    }
    const diffMin = Math.round((date.getTime() - now.getTime()) / 60000);
    if (Math.abs(diffMin) < 60) {
        return relativeFormatter.format(Math.min(diffMin, -1), 'minute');
    }
    const diffHours = Math.round(diffMin / 60);
    if (Math.abs(diffHours) < 24) {
        return relativeFormatter.format(diffHours, 'hour');
    }
    const diffDays = Math.round(diffHours / 24);
    if (Math.abs(diffDays) < 7) {
        return relativeFormatter.format(diffDays, 'day');
    }
    return dateFormatter.format(date);
};
