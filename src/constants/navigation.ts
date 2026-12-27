/**
 * Навігацыя і спасылкі сайта (панэль задач, «Пуск», значкі стала, футэр).
 * Навіны («Коратка») — дадатак да блога, а не асноўны раздзел.
 */
import type { PixelIconName } from '@/components/Retro/icons';

export interface NavItem {
    href: string;
    /** ключ i18n */
    labelKey: string;
    /** піксельны значок */
    icon: PixelIconName;
    /** Ці актыўны пункт для бягучага шляху */
    isActive?: (pathname: string) => boolean;
}

const startsWith = (prefix: string) => (pathname: string) =>
    pathname === prefix || pathname.startsWith(`${prefix}/`);

const isArticles = (pathname: string) =>
    pathname === '/' || pathname.startsWith('/article');

/** Галоўныя раздзелы: кнопкі на панэлі задач */
export const MAIN_NAV: NavItem[] = [
    { href: '/', labelKey: 'nav.home', icon: 'computer', isActive: isArticles },
    { href: '/lessons', labelKey: 'nav.lessons', icon: 'cap', isActive: startsWith('/lessons') },
];

/** Усе раздзелы: меню «Пуск» і футэр */
export const SECTION_LINKS: NavItem[] = [
    ...MAIN_NAV,
    { href: '/#projects', labelKey: 'nav.projects', icon: 'folder', isActive: () => false },
    { href: '/news', labelKey: 'nav.news', icon: 'news', isActive: startsWith('/news') },
    { href: '/media', labelKey: 'nav.media', icon: 'video', isActive: startsWith('/media') },
    { href: '/games', labelKey: 'nav.games', icon: 'gamepad', isActive: startsWith('/games') },
    { href: '/hardware', labelKey: 'nav.hardware', icon: 'chip', isActive: startsWith('/hardware') },
    { href: '/contacts', labelKey: 'nav.contacts', icon: 'mail', isActive: startsWith('/contacts') },
];

/** Акно старонкі: загаловак «C:\\BEL-GEEK\\…» і кнопка на панэлі задач */
export interface PageWindow {
    prefix: string;
    labelKey: string;
    icon: PixelIconName;
    /** Старонка малюе сваё акно сама (без агульнага «C:\\BEL-GEEK\\…») */
    ownWindow?: boolean;
}

/** Старонкі па-за галоўнымі раздзеламі атрымліваюць сваю кнопку на панэлі задач */
export const PAGE_WINDOWS: PageWindow[] = [
    { prefix: '/article', labelKey: 'retro.reader', icon: 'doc', ownWindow: true },
    { prefix: '/news', labelKey: 'nav.news', icon: 'news' },
    { prefix: '/media', labelKey: 'nav.media', icon: 'video' },
    { prefix: '/games', labelKey: 'nav.games', icon: 'gamepad' },
    { prefix: '/hardware', labelKey: 'nav.hardware', icon: 'chip' },
    { prefix: '/contacts', labelKey: 'nav.contacts', icon: 'mail' },
    { prefix: '/profile', labelKey: 'retro.profile', icon: 'user' },
    { prefix: '/author', labelKey: 'author.window', icon: 'user' },
    { prefix: '/editor', labelKey: 'retro.editor', icon: 'pencil' },
    { prefix: '/draft', labelKey: 'retro.reader', icon: 'doc', ownWindow: true },
    { prefix: '/admin', labelKey: 'retro.admin', icon: 'computer' },
];

export const findPageWindow = (pathname: string) =>
    PAGE_WINDOWS.find((page) => startsWith(page.prefix)(pathname));

export interface ExternalLink {
    label: string;
    href: string;
    /** колер значка ў меню і футэры */
    color?: string;
    /** кароткі подпіс для значка (TG, DC…) */
    short?: string;
    /** піксельны значок */
    icon?: PixelIconName;
    /** ключ у home.projects.* для назвы і апісання */
    key?: string;
}

export const PROJECT_LINKS: ExternalLink[] = [
    { key: 'goman', label: 'Goman', href: 'https://goman.live', color: '#10b981', icon: 'globe' },
    { key: 'dnd', label: 'DnD', href: 'https://dnd.bel-geek.com', color: '#f97316', icon: 'dice' },
    { key: 'zaspa', label: 'Zaspa', href: 'https://zaspa.online', color: '#f59e0b', icon: 'bottle' },
    { key: 'composer', label: 'Composer', href: 'https://composer.bel-geek.com', color: '#8b5cf6', icon: 'pencil' },
    { key: 'passcv', label: 'PassCV', href: 'https://passcv.app', color: '#22c55e', icon: 'doc' },
    // сайт сяброў з гульнявымі лакалізацыямі (ён жа першы ў «Гульні → Лакалізацыі»)
    { key: 'belgames', label: 'Belarusian Games', href: 'https://belarusian.games', color: '#d42020', icon: 'gamepad' },
];

export const SOCIAL_LINKS: ExternalLink[] = [
    { label: 'Telegram', short: 'TG', href: 'https://t.me/bel_frontend', color: '#229ed9' },
    { key: 'discord', label: 'Discord', short: 'DC', href: 'https://discord.gg/TDuFF4kAJ4', color: '#5865f2', icon: 'chat' },
    { label: 'LinkedIn', short: 'in', href: 'https://www.linkedin.com/groups/14273255/', color: '#0a66c2' },
    { label: 'GitHub', short: 'GH', href: 'https://github.com/bel-frontend/bel-frontend.github.io', color: '#1f2328' },
];

/** Праекты супольнасці + Discord-бот (акно «Нашы праекты» і лічыльнік на галоўнай) */
export const SHOWCASE_PROJECTS: ExternalLink[] = [
    ...PROJECT_LINKS,
    ...SOCIAL_LINKS.filter((link) => link.key === 'discord'),
];

export const SUPPORT_URL = 'https://www.buymeacoffee.com/gomanlivesy';

export const isNavItemActive = (item: NavItem, pathname: string) =>
    item.isActive ? item.isActive(pathname) : pathname === item.href;
