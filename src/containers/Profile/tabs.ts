/**
 * Рэестр укладак кабінета (/profile?tab=<id>). Новая ўкладка — адзін радок тут
 * і адзін кампанент у ./components. Парадак у спісе = парадак на экране.
 */
import type { ComponentType } from 'react';
import { MyArtickles } from './components/MyArtickles';
import { AuthorProfileForm } from './components/AuthorProfileForm';
import { AuthorStats } from './components/AuthorStats';
import { CabinetSettings } from './components/CabinetSettings';

export interface CabinetTabProps {
    /** Пераключыць кабінет на іншую ўкладку (напр. з банера «Запоўніце профіль») */
    openTab: (id: CabinetTabId) => void;
}

export const CABINET_TABS = [
    { id: 'articles', labelKey: 'cabinet.tabs.articles', Component: MyArtickles },
    { id: 'stats', labelKey: 'cabinet.tabs.stats', Component: AuthorStats },
    { id: 'author', labelKey: 'cabinet.tabs.author', Component: AuthorProfileForm },
    { id: 'settings', labelKey: 'cabinet.tabs.settings', Component: CabinetSettings },
] as const satisfies readonly { id: string; labelKey: string; Component: ComponentType<CabinetTabProps> }[];

export type CabinetTabId = (typeof CABINET_TABS)[number]['id'];

export const findCabinetTab = (id?: string | null) =>
    CABINET_TABS.find((tab) => tab.id === id) ?? CABINET_TABS[0];
