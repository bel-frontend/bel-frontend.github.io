'use client';
import React from 'react';
import Link from 'next/link';
import { useSelector } from 'react-redux';

import { currentUserIsAuth } from '@/modules/auth';
import { useTranslation } from '@/modules/i18next';
import { SUPPORT_URL } from '@/constants/navigation';
import { PixelIcon, PixelIconName } from '@/components/Retro';

import style from './home.module.scss';

/** Значкі на «працоўным стале» (на мабільных — радок 4×2 над вокнамі) */
export const DesktopIcons = () => {
    const { t } = useTranslation();
    const userIsAuth = useSelector(currentUserIsAuth);

    const icons: { href: string; labelKey: string; icon: PixelIconName; external?: boolean }[] = [
        { href: '/#articles', labelKey: 'nav.articles', icon: 'computer' },
        { href: '/lessons', labelKey: 'nav.lessons', icon: 'cap' },
        { href: '/#projects', labelKey: 'nav.projects', icon: 'folder' },
        { href: '/news', labelKey: 'nav.news', icon: 'news' },
        { href: userIsAuth ? '/editor/add' : '/login', labelKey: 'nav.write', icon: 'pencil' },
        { href: '/contacts', labelKey: 'nav.contacts', icon: 'mail' },
        { href: SUPPORT_URL, labelKey: 'retro.coffee', icon: 'coffee', external: true },
        { href: userIsAuth ? '/profile' : '/login', labelKey: userIsAuth ? 'retro.profile' : 'header.menu.login', icon: 'user' },
    ];

    return (
        <nav className={style.icons} aria-label={t('retro.desktop')}>
            {icons.map((item) =>
                item.external ? (
                    <a key={item.labelKey} className={style.dicon} href={item.href} target="_blank" rel="noopener noreferrer">
                        <PixelIcon name={item.icon} size={32} />
                        <span>{t(item.labelKey)}</span>
                    </a>
                ) : (
                    <Link key={item.labelKey} className={style.dicon} href={item.href}>
                        <PixelIcon name={item.icon} size={32} />
                        <span>{t(item.labelKey)}</span>
                    </Link>
                ),
            )}
        </nav>
    );
};
