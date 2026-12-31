/**
 * Рэестр раздзелаў (табаў) старонкі «Гульні» — адзіная крыніца праўды.
 *
 * Каб дадаць, прыбраць або пераставіць таб, змяніце толькі гэты масіў:
 * - `kind: 'feed'`    — тэматычная стужка `feed` з TOPIC_FEEDS (свежыя відэа + навіны);
 * - `kind: 'catalog'` — запісы з бэкэнда з `section === id` (кіруюцца ў адмінцы).
 * Як малюецца кожны `kind`, вызначае `SECTION_RENDERERS` у `containers/Games/sections`.
 * Першы раздзел адкрываецца на `/games`, астатнія — на `/games/<id>`.
 * Бэкэнд спіса раздзелаў не ведае, таму новы каталог не патрабуе змен на сэрвэры.
 */
import type { AppId } from '@/modules/apps/catalog';
import type { TopicFeedId } from '@/modules/topics/feeds';
import type { GameKind } from './api';

export type GameSectionKind = 'feed' | 'catalog';


export interface GameSection {
    id: string;
    kind: GameSectionKind;
    /** Назва таба */
    label: string;
    /** Загаловак і ўводны тэкст старонкі раздзела */
    title: string;
    lead: string;
    /** Тэкст, калі ў раздзеле пакуль пуста */
    empty: string;
    /** Убудаваныя праграмы з рэестра APPS, якія паказаць першымі */
    builtins?: AppId[];
    /** Як паказваць новыя гульні раздзела: адмінка падстаўляе гэта пры выбары раздзела */
    defaultGameKind?: GameKind;
    /** Для `kind: 'feed'` — якая тэматычная стужка */
    feed?: TopicFeedId;
}

export const GAME_SECTIONS: GameSection[] = [
    {
        id: 'news',
        kind: 'feed',
        feed: 'games',
        label: 'Навіны',
        title: 'Гульні',
        lead: 'Свежыя відэа пра гульні ад нашых аўтараў і навіны гульнявой індустрыі па-беларуску.',
        empty: 'Навін пра гульні пакуль няма. Зазірніце крыху пазней.',
    },
    {
        id: 'localization',
        kind: 'catalog',
        label: 'Лакалізацыі',
        title: 'Лакалізацыі гульняў',
        lead: 'Гульні па-беларуску і людзі, якія іх перакладаюць.',
        empty: 'Тут хутка з’явяцца лакалізацыі.',
    },
    {
        id: 'belarusian',
        kind: 'catalog',
        label: 'Беларускія гульні',
        title: 'Беларускія гульні',
        lead: 'Гульні беларускіх распрацоўшчыкаў: ад студый да невялікіх інды-праектаў.',
        empty: 'Тут хутка з’явяцца гульні беларускіх распрацоўшчыкаў.',
    },
    {
        id: 'opensource',
        kind: 'catalog',
        label: 'Open source',
        title: 'Open source гульні',
        lead: 'Браўзерныя гульні з адкрытым кодам: у многія можна гуляць проста тут і паглядзець, як яны зробленыя.',
        empty: 'Гульняў пакуль няма.',
        builtins: ['saper', 'klondike', 'spider', 'freecell'],
    },
    {
        id: 'desktop',
        kind: 'catalog',
        defaultGameKind: 'link',
        label: 'Вялікія open source',
        title: 'Вялікія open source гульні',
        lead: 'Бясплатныя гульні з адкрытым кодам, якія варта спампаваць: стратэгіі, рагалікі, гонкі і цэлыя светы. Некаторыя ёсць і па-беларуску.',
        empty: 'Гульняў пакуль няма.',
    },
];

export const DEFAULT_GAME_SECTION = GAME_SECTIONS[0];
export const CATALOG_SECTIONS = GAME_SECTIONS.filter(
    (section) => section.kind === 'catalog',
);

export const findGameSection = (id?: string) =>
    GAME_SECTIONS.find((section) => section.id === id);

export const gameSectionHref = (section: GameSection) =>
    section.id === DEFAULT_GAME_SECTION.id ? '/games' : `/games/${section.id}`;
