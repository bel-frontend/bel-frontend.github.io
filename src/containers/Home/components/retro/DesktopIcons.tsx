'use client';
import React from 'react';
import Link from 'next/link';
import { useSelector } from 'react-redux';

import { currentUserIsAuth } from '@/modules/auth';
import { useTranslation } from '@/modules/i18next';
import { openApp } from '@/modules/apps';
import { PixelIcon, PixelIconName } from '@/components/Retro';

import style from './home.module.scss';

/** Значкі на «працоўным стале» (на мабільных — радок 4×2 над вокнамі) */
export const DesktopIcons = () => {
    const { t } = useTranslation();
    const userIsAuth = useSelector(currentUserIsAuth);

    // на мабільных — 8 значкоў (4×2): «Кантакты» ёсць у «Пуску» і ў меню акна, «Сапёр» — у «Гульнях»
    const icons: { href: string; labelKey: string; icon: PixelIconName; app?: 'saper'; hideMobile?: boolean }[] = [
        { href: '/#articles', labelKey: 'nav.articles', icon: 'computer' },
        { href: '/lessons', labelKey: 'nav.lessons', icon: 'cap' },
        { href: '/#projects', labelKey: 'nav.projects', icon: 'folder' },
        { href: '/news', labelKey: 'nav.news', icon: 'news' },
        { href: '/media', labelKey: 'nav.media', icon: 'video' },
        { href: '/games', labelKey: 'nav.games', icon: 'gamepad' },
        { href: userIsAuth ? '/editor/add' : '/login', labelKey: 'nav.write', icon: 'pencil' },
        { href: '/contacts', labelKey: 'nav.contacts', icon: 'mail', hideMobile: true },
        { href: '#saper', labelKey: 'retro.saper_title', icon: 'mine', app: 'saper', hideMobile: true },
        { href: userIsAuth ? '/profile' : '/login', labelKey: userIsAuth ? 'retro.profile' : 'header.menu.login', icon: 'user' },
    ];

    return (
        <nav className={style.icons} aria-label={t('retro.desktop')}>
            {icons.map((item) =>
                item.app ? (
                    <button
                        key={item.labelKey}
                        type="button"
                        className={item.hideMobile ? `${style.dicon} ${style.hideM}` : style.dicon}
                        onClick={() => openApp('saper')}
                    >
                        <PixelIcon name={item.icon} size={32} />
                        <span>{t(item.labelKey)}</span>
                    </button>
                ) : (
                    <Link
                        key={item.labelKey}
                        className={item.hideMobile ? `${style.dicon} ${style.hideM}` : style.dicon}
                        href={item.href}
                    >
                        <PixelIcon name={item.icon} size={32} />
                        <span>{t(item.labelKey)}</span>
                    </Link>
                ),
            )}
        </nav>
    );
};
