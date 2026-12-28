/**
 * Рэестры раздзела «Пераклады». Бэкэнд захоўвае толькі slug (`type`, `voice`), назвы і спіс — тут.
 * Новы тып або від перакладу = радок у масіве: фільтр, формы і адмінка бяруць яго адсюль.
 */
import type { Translation } from './types';

export interface CatalogOption {
    id: string;
    /** Назва аднаго рэліза («Фільм») */
    label: string;
}

export interface TranslationType extends CatalogOption {
    /** Назва ў фільтры («Фільмы») */
    plural: string;
    /** Мае сезоны і серыі: у формах ёсць адпаведныя палі */
    serial?: boolean;
}

export const TRANSLATION_TYPES: TranslationType[] = [
    { id: 'film', label: 'Фільм', plural: 'Фільмы' },
    { id: 'series', label: 'Серыял', plural: 'Серыялы', serial: true },
    { id: 'cartoon', label: 'Мультфільм', plural: 'Мультфільмы' },
    {
        id: 'cartoon-series',
        label: 'Мультсерыял',
        plural: 'Мультсерыялы',
        serial: true,
    },
    { id: 'anime', label: 'Анімэ', plural: 'Анімэ', serial: true },
];

export const TRANSLATION_VOICES: CatalogOption[] = [
    { id: 'dub', label: 'Дубляж' },
    { id: 'voiceover', label: 'Агучка' },
    { id: 'sub', label: 'Субтытры' },
];

export const optionLabel = (options: CatalogOption[], id: string) =>
    options.find((option) => option.id === id)?.label ?? id;

export const isSerial = (type: string) =>
    Boolean(TRANSLATION_TYPES.find(({ id }) => id === type)?.serial);

/** «Сезон 1, серыі 1–3». Старыя запісы маюць гатовы тэкст у `release` */
export const releaseLabel = ({
    season,
    episodes,
    release,
}: Pick<Translation, 'season' | 'episodes' | 'release'>) => {
    const parts = [
        season ? `сезон ${season}` : '',
        episodes
            ? `${episodes.includes('–') ? 'серыі' : 'серыя'} ${episodes}`
            : '',
    ].filter(Boolean);
    const text = parts.join(', ');
    return text ? text[0].toUpperCase() + text.slice(1) : release || '';
};
