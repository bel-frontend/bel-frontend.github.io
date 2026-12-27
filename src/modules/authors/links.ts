/**
 * Рэестр тыпаў спасылак у профілі аўтара. Бэкэнд захоўвае толькі `kind` (slug),
 * подпіс і значок вырашае фронт. Новы тып — адзін радок тут.
 */
import type { PixelIconName } from '@/components/Retro';

export interface AuthorLinkKind {
    kind: string;
    label: string;
    icon: PixelIconName;
    placeholder: string;
}

export const AUTHOR_LINK_KINDS: AuthorLinkKind[] = [
    { kind: 'site', label: 'Сайт', icon: 'globe', placeholder: 'https://example.com' },
    { kind: 'github', label: 'GitHub', icon: 'computer', placeholder: 'https://github.com/…' },
    { kind: 'telegram', label: 'Telegram', icon: 'chat', placeholder: 'https://t.me/…' },
    { kind: 'youtube', label: 'YouTube', icon: 'video', placeholder: 'https://youtube.com/@…' },
    { kind: 'twitch', label: 'Twitch', icon: 'video', placeholder: 'https://twitch.tv/…' },
    { kind: 'other', label: 'Іншае', icon: 'globe', placeholder: 'https://…' },
];

export const findLinkKind = (kind?: string) =>
    AUTHOR_LINK_KINDS.find((item) => item.kind === kind) ?? AUTHOR_LINK_KINDS[AUTHOR_LINK_KINDS.length - 1];
