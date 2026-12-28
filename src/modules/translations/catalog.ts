/**
 * Рэестры раздзела «Пераклады». Бэкэнд захоўвае толькі slug (`type`, `voice`), назвы і спіс — тут.
 * Новы тып або від перакладу = радок у масіве: фільтр, формы і адмінка бяруць яго адсюль.
 */
export interface CatalogOption {
    id: string;
    /** Назва аднаго рэліза («Фільм») */
    label: string;
}

export interface TranslationType extends CatalogOption {
    /** Назва ў фільтры («Фільмы») */
    plural: string;
}

export const TRANSLATION_TYPES: TranslationType[] = [
    { id: 'film', label: 'Фільм', plural: 'Фільмы' },
    { id: 'series', label: 'Серыял', plural: 'Серыялы' },
    { id: 'anime', label: 'Анімэ', plural: 'Анімэ' },
];

export const TRANSLATION_VOICES: CatalogOption[] = [
    { id: 'dub', label: 'Дубляж' },
    { id: 'voiceover', label: 'Агучка' },
    { id: 'sub', label: 'Субтытры' },
];

export const optionLabel = (options: CatalogOption[], id: string) =>
    options.find((option) => option.id === id)?.label ?? id;
