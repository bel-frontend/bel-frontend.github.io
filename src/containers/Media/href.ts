/** Адрас старонкі /media з фільтрамі. Адзінае месца, дзе збіраюцца яе параметры. */
export const mediaHref = ({
    topic,
    channel,
    page,
}: {
    topic?: string;
    channel?: string;
    page?: number;
}) => {
    const params = new URLSearchParams();
    if (topic) params.set('topic', topic);
    if (channel) params.set('channel', channel);
    if (page && page > 1) params.set('page', String(page));
    const query = params.toString();
    return query ? `/media?${query}` : '/media';
};
