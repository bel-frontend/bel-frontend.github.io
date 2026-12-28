/**
 * Дрэва сайта для правадыра на галоўнай і для меню «Пуск».
 *
 * Тут нічога не дублюецца: першы ўзровень — раздзелы з `SECTION_LINKS`, укладкі бяруцца з рэестраў саміх раздзелаў
 * (катэгорыі навін, тэмы і табы відэа, табы гульняў, праекты, сацсеткі). Каб у дрэве з'явіўся новы раздзел ці таб,
 * дастаткова дадаць яго ў адпаведны рэестр. Каб раздзел атрымаў укладкі, дадайце радок у `SECTION_CHILDREN`.
 */
import type { PixelIconName } from '@/components/Retro/icons';
import {
    DEFAULT_GAME_SECTION,
    GAME_SECTIONS,
    gameSectionHref,
} from '@/modules/games/sections';
import { APPS, AppId } from '@/modules/apps/catalog';
import { MEDIA_TOPIC_LIST } from '@/modules/media/api';
import {
    DEFAULT_MEDIA_SECTION,
    MEDIA_SECTIONS,
    mediaSectionHref,
} from '@/modules/media/sections';
import { NEWS_CATEGORIES } from '@/modules/news/api';
import { TOPIC_FEEDS } from '@/modules/topics/feeds';

import {
    ExternalLink,
    PROJECT_LINKS,
    SECTION_LINKS,
    SOCIAL_LINKS,
} from './navigation';

export interface SiteNode {
    /** Унікальны ключ (для стану «раскрыта») */
    id: string;
    /** Няма href — вузел толькі раскрывае ўкладкі (група) або адкрывае праграму (`app`) */
    href?: string;
    /** Убудаваная праграма: адкрываецца акном без пераходу */
    app?: AppId;
    /** Ключ i18n або гатовы подпіс */
    labelKey?: string;
    label?: string;
    icon: PixelIconName;
    /** Лічба побач з назвай (колькасць артыкулаў і пад.) */
    count?: number;
    /** Знешні сайт — адкрываецца ў новай укладцы */
    external?: boolean;
    /** Статычная старонка па-за Next (урокі ў public/) — звычайная спасылка */
    native?: boolean;
    isActive?: (pathname: string, search: string) => boolean;
    children?: SiteNode[];
}

/** Курсы раздзела «Урокі» (статычныя старонкі ў public/lessons) */
export const LESSON_COURSES: SiteNode[] = [
    {
        id: 'lesson-aws-aif-c01',
        label: 'AWS AI Practitioner',
        href: '/lessons/aws/aif-c01',
        icon: 'cap',
        native: true,
    },
];

const queryActive =
    (path: string, key: string, value: string) =>
    (pathname: string, search: string) =>
        pathname === path && new URLSearchParams(search).get(key) === value;

const externalNodes = (prefix: string, links: ExternalLink[]): SiteNode[] =>
    links.map((link) => ({
        id: `${prefix}-${link.key ?? link.label}`,
        label: link.label,
        href: link.href,
        icon: link.icon ?? 'globe',
        external: true,
    }));

/** Укладкі раздзелаў па іх `href` у SECTION_LINKS */
const SECTION_CHILDREN: Record<string, SiteNode[]> = {
    '/lessons': LESSON_COURSES,
    '/#projects': externalNodes('project', PROJECT_LINKS),
    '/news': NEWS_CATEGORIES.map(({ id, label }) => ({
        id: `news-${id}`,
        label,
        href: `/news?category=${id}`,
        icon: 'news',
        isActive: queryActive('/news', 'category', id),
    })),
    // тэмы першага таба (сам ён — /media) і астатнія табы
    '/media': [
        ...MEDIA_TOPIC_LIST.map(
            ({ id, label }): SiteNode => ({
                id: `media-${id}`,
                label,
                href: `/media?topic=${id}`,
                icon: 'video',
                isActive: queryActive('/media', 'topic', id),
            }),
        ),
        ...MEDIA_SECTIONS.filter(
            ({ id }) => id !== DEFAULT_MEDIA_SECTION.id,
        ).map(
            ({ id, label }): SiteNode => ({
                id: `media-${id}`,
                label,
                href: mediaSectionHref(id),
                icon: 'video',
            }),
        ),
    ],
    '/games': GAME_SECTIONS.map((section) => {
        const href = gameSectionHref(section);
        return {
            id: `games-${section.id}`,
            label: section.label,
            href,
            icon: 'gamepad',
            // «Навіны» — гэта сам /games, таму для яго толькі дакладнае супадзенне
            isActive: (pathname: string) =>
                pathname === href ||
                (section.id !== DEFAULT_GAME_SECTION.id &&
                    pathname.startsWith(`${href}/`)),
        };
    }),
    // у «Жалеза» няма табаў: укладкі вядуць на навіны і відэа гэтай тэмы
    '/hardware': [
        {
            id: 'hardware-news',
            labelKey: 'nav.news',
            href: `/news?category=${TOPIC_FEEDS.hardware.newsCategory}`,
            icon: 'news',
            isActive: queryActive(
                '/news',
                'category',
                TOPIC_FEEDS.hardware.newsCategory,
            ),
        },
        {
            id: 'hardware-video',
            labelKey: 'nav.media',
            href: `/media?topic=${TOPIC_FEEDS.hardware.videoTopic}`,
            icon: 'video',
            isActive: queryActive(
                '/media',
                'topic',
                TOPIC_FEEDS.hardware.videoTopic,
            ),
        },
    ],
    '/contacts': externalNodes('social', SOCIAL_LINKS),
};

/** Раздзелы сайта з укладкамі */
export const SITE_TREE: SiteNode[] = SECTION_LINKS.map((item) => ({
    id: item.href,
    href: item.href,
    labelKey: item.labelKey,
    icon: item.icon,
    isActive: item.isActive
        ? (pathname: string) => item.isActive!(pathname)
        : undefined,
    children: SECTION_CHILDREN[item.href],
}));

/** Ці актыўны вузел або хто-небудзь з яго ўкладак */
export const isNodeActive = (
    node: SiteNode,
    pathname: string,
    search: string,
): boolean =>
    (node.isActive
        ? node.isActive(pathname, search)
        : pathname === node.href) ||
    Boolean(
        node.children?.some((child) => isNodeActive(child, pathname, search)),
    );

/** «Праграмы» ў «Пуску»: убудаваныя гульні з рэестра APPS */
export const APPS_NODE: SiteNode = {
    id: 'apps',
    labelKey: 'retro.apps',
    icon: 'cards',
    children: APPS.map((app) => ({
        id: `app-${app.id}`,
        labelKey: app.titleKey,
        icon: app.icon,
        app: app.id,
    })),
};
