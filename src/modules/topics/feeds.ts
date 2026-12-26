/**
 * Тэматычныя стужкі: свежыя відэа нашых каналаў + навіны «Кораткі» адной тэмы.
 * Выкарыстоўваюцца ў табе «Навіны» раздзела «Гульні» і на старонцы «Жалеза».
 * Новая тэма = радок тут (тэма відэа з MEDIA_TOPIC_LIST + катэгорыя навін з NEWS_CATEGORIES).
 */
import type { MediaTopic } from '@/modules/media/api';
import type { NewsCategoryId } from '@/modules/news/api';

export interface TopicFeed {
    id: string;
    videoTopic: MediaTopic;
    newsCategory: NewsCategoryId;
    /** «пра гульні» — для подпісаў «Усе навіны пра гульні →» */
    about: string;
    empty: string;
    /** Калі ў тэмы ёсць свая старонка (а не таб у іншым раздзеле) */
    page?: {
        path: string;
        title: string;
        eyebrow: string;
        lead: string;
    };
}

export const TOPIC_FEEDS = {
    games: {
        id: 'games',
        videoTopic: 'games',
        newsCategory: 'games',
        about: 'пра гульні',
        empty: 'Навін пра гульні пакуль няма. Зазірніце крыху пазней.',
    },
    hardware: {
        id: 'hardware',
        videoTopic: 'hardware',
        newsCategory: 'hardware',
        about: 'пра жалеза',
        empty: 'Навін і відэа пра жалеза пакуль няма. Зазірніце крыху пазней.',
        page: {
            path: '/hardware',
            title: 'Жалеза',
            eyebrow: 'Жалеза · Bel-Geek',
            lead: 'Камп’ютары, кампаненты, гаджэты і перыферыя: свежыя відэа нашых аўтараў і навіны тэхнікі па-беларуску.',
        },
    },
} satisfies Record<string, TopicFeed>;

export type TopicFeedId = keyof typeof TOPIC_FEEDS;
