import { mediaSectionHref } from '@/modules/media/sections';

/** Адрас таба «Пераклады» з фільтрам і старонкай. Адзінае месца, дзе збіраюцца яго параметры */
export const translationsHref = ({
    type,
    page,
}: { type?: string; page?: number } = {}) => {
    const params = new URLSearchParams();
    if (type) params.set('type', type);
    if (page && page > 1) params.set('page', String(page));
    const query = params.toString();
    const base = mediaSectionHref('translations');
    return query ? `${base}?${query}` : base;
};
