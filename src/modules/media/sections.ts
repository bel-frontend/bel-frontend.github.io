/**
 * Рэестр табаў старонкі «Відэа і стрымы» — адзіная крыніца праўды.
 *
 * Першы таб адкрываецца на `/media`, астатнія — на `/media/<id>`. З рэестра бяруцца табы, маршруты,
 * метаданыя, sitemap і дрэва сайта. Новы таб = радок тут + рэндэрар у `containers/Media/sections`.
 */
import { MEDIA_TOPIC_LIST } from '@/modules/media/api';
import { TRANSLATION_TYPES } from '@/modules/translations/catalog';

export type MediaSectionId = 'videos' | 'translations';

/** Параметры адраса старонкі */
export type MediaQuery = Record<string, string | undefined>;

export interface MediaSection {
    id: MediaSectionId;
    /** Назва таба */
    label: string;
    eyebrow: string;
    /** Загаловак і ўводны тэкст старонкі */
    title: string;
    lead: string;
    metaTitle: string;
    metaDescription: string;
    /** Фільтр таба: параметр адраса, значэнні і пачатак загалоўка («Відэа: Гульні») */
    filter: {
        key: string;
        prefix: string;
        options: { id: string; label: string }[];
    };
}

export const MEDIA_SECTIONS: MediaSection[] = [
    {
        id: 'videos',
        label: 'Відэа і стрымы',
        eyebrow: 'Супольнасць · Гульні · Жалеза · Стрымы',
        title: 'Відэа і стрымы',
        lead: 'Трансляцыі і відэа ўдзельнікаў супольнасці на YouTube і Twitch. Каналы і відэа адбірае адміністрацыя сайта.',
        metaTitle: 'Відэа і стрымы супольнасці',
        metaDescription:
            'Відэа і трансляцыі ўдзельнікаў супольнасці Bel-Geek: гульні, жалеза і тэхналогіі па-беларуску.',
        filter: { key: 'topic', prefix: 'Відэа', options: MEDIA_TOPIC_LIST },
    },
    {
        id: 'translations',
        label: 'Пераклады',
        eyebrow: 'Фільмы · Серыялы · Анімэ',
        title: 'Пераклады па-беларуску',
        lead: 'Што новага выйшла па-беларуску: фільмы, серыялы і анімэ з дубляжом, агучкай або субтытрамі. Глядзець — на старонках каманд, якія іх перакладаюць.',
        metaTitle: 'Новыя пераклады фільмаў, серыялаў і анімэ па-беларуску',
        metaDescription:
            'Навіны пра выхад беларускіх перакладаў фільмаў, серыялаў і анімэ: дубляж, агучка, субтытры і каманды перакладчыкаў.',
        filter: {
            key: 'type',
            prefix: 'Пераклады',
            options: TRANSLATION_TYPES.map(({ id, plural }) => ({
                id,
                label: plural,
            })),
        },
    },
];

export const DEFAULT_MEDIA_SECTION = MEDIA_SECTIONS[0];

export const findMediaSection = (id?: string) =>
    MEDIA_SECTIONS.find((section) => section.id === id);

export const mediaSectionHref = (id: MediaSectionId) =>
    id === DEFAULT_MEDIA_SECTION.id ? '/media' : `/media/${id}`;

/** Выбранае значэнне фільтра, калі яно ёсць у рэестры */
export const activeFilter = ({ filter }: MediaSection, query: MediaQuery) =>
    filter.options.find((option) => option.id === query[filter.key]);
