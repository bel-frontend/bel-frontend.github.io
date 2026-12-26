/**
 * Рэестр убудаваных праграм сайта («Сапёр», пасьянсы). Адзіная крыніца для «Пуску», панэлі задач,
 * вокнаў і карткі ў «Гульні → Open source». Новая праграма = радок тут + кампанент у APP_COMPONENTS
 * (src/components/Apps/registry.ts).
 */
import type { PixelIconName } from '@/components/Retro/icons';

export const APP_IDS = ['saper', 'klondike', 'spider', 'freecell'] as const;
export type AppId = (typeof APP_IDS)[number];

export interface AppMeta {
    id: AppId;
    /** Ключ i18n назвы */
    titleKey: string;
    icon: PixelIconName;
    /** Для карткі ў каталогу (публічныя старонкі — па-беларуску) */
    description: string;
    tags: string[];
    /** Фон вокладкі карткі */
    cover: string;
}

const FELT = 'radial-gradient(circle at 50% 40%, #138a4c, #0b6b3a 70%)';

export const APPS: AppMeta[] = [
    {
        id: 'saper',
        titleKey: 'retro.saper_title',
        icon: 'mine',
        description:
            'Класіка на час: адкрыйце ўсе клеткі і не падарвіцеся. Тры ўзроўні складанасці.',
        tags: ['галаваломка', 'bel-geek'],
        cover: 'repeating-linear-gradient(45deg, #008080 0 8px, #007070 8px 16px)',
    },
    {
        id: 'klondike',
        titleKey: 'retro.klondike_title',
        icon: 'cards',
        description:
            'Самы вядомы пасьянс: збярыце ўсе масці ў дом ад туза да караля. Калода па адной або па тры карты.',
        tags: ['пасьянс', 'bel-geek'],
        cover: FELT,
    },
    {
        id: 'spider',
        titleKey: 'retro.spider_title',
        icon: 'spider',
        description:
            'Збярыце восем поўных масцяў ад караля да туза проста ў слупках. Адна, дзве або чатыры масці.',
        tags: ['пасьянс', 'bel-geek'],
        cover: FELT,
    },
    {
        id: 'freecell',
        titleKey: 'retro.freecell_title',
        icon: 'freecell',
        description:
            'Усе карты адкрытыя, ёсць чатыры вольныя ячэйкі. Амаль кожную раздачу можна раскласці — справа толькі ў галаве.',
        tags: ['пасьянс', 'bel-geek'],
        cover: FELT,
    },
];

export const findApp = (id: AppId) => APPS.find((app) => app.id === id)!;
