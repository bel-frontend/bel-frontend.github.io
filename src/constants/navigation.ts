/**
 * Навігацыя і спасылкі сайта (шапка, меню раздзелаў, tabbar, футэр).
 * Навіны («Коратка») — дадатак да блога: іх няма ў галоўнай навігацыі і tabbar.
 */

export interface NavItem {
    href: string;
    /** ключ i18n */
    labelKey: string;
    /** Ці актыўны пункт для бягучага шляху */
    isActive?: (pathname: string) => boolean;
}

const startsWith = (prefix: string) => (pathname: string) =>
    pathname === prefix || pathname.startsWith(`${prefix}/`);

const isArticles = (pathname: string) =>
    pathname === '/' || pathname.startsWith('/article');

/** Галоўная навігацыя ў шапцы */
export const MAIN_NAV: NavItem[] = [
    { href: '/', labelKey: 'nav.articles', isActive: isArticles },
    { href: '/lessons', labelKey: 'nav.lessons', isActive: startsWith('/lessons') },
];

/** Усе раздзелы: мабільнае меню і футэр */
export const SECTION_LINKS: NavItem[] = [
    ...MAIN_NAV,
    { href: '/news', labelKey: 'nav.news', isActive: startsWith('/news') },
    { href: '/contacts', labelKey: 'nav.contacts', isActive: startsWith('/contacts') },
];

export interface ExternalLink {
    label: string;
    href: string;
    /** колер значка ў меню і футэры */
    color?: string;
    /** кароткі подпіс для значка (TG, DC…) */
    short?: string;
}

export const PROJECT_LINKS: ExternalLink[] = [
    { label: 'Goman', href: 'https://goman.live', color: '#10b981' },
    { label: 'DnD', href: 'https://dnd.bel-geek.com', color: '#f97316' },
    { label: 'Zaspa', href: 'https://zaspa.online', color: '#f59e0b' },
    { label: 'Composer', href: 'https://composer.bel-geek.com', color: '#8b5cf6' },
    { label: 'PassCV', href: 'https://passcv.app', color: '#22c55e' },
];

export const SOCIAL_LINKS: ExternalLink[] = [
    { label: 'Telegram', short: 'TG', href: 'https://t.me/bel_frontend', color: '#229ed9' },
    { label: 'Discord', short: 'DC', href: 'https://discord.gg/TDuFF4kAJ4', color: '#5865f2' },
    { label: 'LinkedIn', short: 'in', href: 'https://www.linkedin.com/groups/14273255/', color: '#0a66c2' },
    { label: 'GitHub', short: 'GH', href: 'https://github.com/bel-frontend/bel-frontend.github.io', color: '#1f2328' },
];

export const SUPPORT_URL = 'https://www.buymeacoffee.com/gomanlivesy';

export const isNavItemActive = (item: NavItem, pathname: string) =>
    item.isActive ? item.isActive(pathname) : pathname === item.href;
