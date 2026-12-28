import type { ComponentType } from 'react';
import { UsersTab } from './components/UsersTab';
import { ModerationTab } from './components/ModerationTab';
import { NewsTab } from './components/NewsTab';
import { MediaTab } from './components/MediaTab';
import { GamesTab } from './components/GamesTab';
import { TranslationsTab } from './components/TranslationsTab';
import { RegistryTab } from './components/RegistryTab';

export interface AdminTabProps {
    currentUserId: string;
    currentUserRole?: string;
}

export interface AdminTab {
    key: string;
    labelKey: string;
    Component: ComponentType<AdminTabProps>;
}

/** Укладкі адмінкі (ADM-5): новая ўкладка — новы кампанент і радок тут */
export const ADMIN_TABS: AdminTab[] = [
    { key: 'users', labelKey: 'admin.tabs.users', Component: UsersTab },
    { key: 'moderation', labelKey: 'admin.tabs.moderation', Component: ModerationTab },
    { key: 'news', labelKey: 'admin.tabs.news', Component: NewsTab },
    { key: 'media', labelKey: 'admin.tabs.media', Component: MediaTab },
    { key: 'translations', labelKey: 'admin.tabs.translations', Component: TranslationsTab },
    { key: 'games', labelKey: 'admin.tabs.games', Component: GamesTab },
    { key: 'registry', labelKey: 'admin.tabs.registry', Component: RegistryTab },
];
