'use client';
import React from 'react';
import Link from 'next/link';
import { useSelector } from 'react-redux';

import { currentUserIsAuth } from '@/modules/auth';
import { useTranslation } from '@/modules/i18next';
import { PixelIcon, PixelIconName } from '@/components/Retro';

import style from './home.module.scss';

interface DesktopIcon {
    /** Адрас для госця і для ўвайшоўшага карыстальніка */
    href: string | ((isAuth: boolean) => string);
    labelKey: string | ((isAuth: boolean) => string);
    icon: PixelIconName;
}

/**
 * Значкі на «працоўным стале». Тут толькі галоўнае. Астатнія раздзелы (Праекты, Коратка, Кантакты, Сапёр)
 * ёсць у «Пуску» і ў футэры (`SECTION_LINKS`). Каб дадаць або прыбраць значок, змяніце адзін радок.
 */
const DESKTOP_ICONS: DesktopIcon[] = [
    { href: '/#articles', labelKey: 'nav.articles', icon: 'computer' },
    { href: '/lessons', labelKey: 'nav.lessons', icon: 'cap' },
    { href: '/media', labelKey: 'nav.media', icon: 'video' },
    { href: '/games', labelKey: 'nav.games', icon: 'gamepad' },
    { href: (isAuth) => (isAuth ? '/editor/add' : '/login'), labelKey: 'nav.write', icon: 'pencil' },
    {
        href: (isAuth) => (isAuth ? '/profile' : '/login'),
        labelKey: (isAuth) => (isAuth ? 'retro.profile' : 'header.menu.login'),
        icon: 'user',
    },
];

const resolve = (value: string | ((isAuth: boolean) => string), isAuth: boolean) =>
    typeof value === 'function' ? value(isAuth) : value;

/** Значкі на «працоўным стале» (на мабільных — сетка 3×2 над вокнамі) */
export const DesktopIcons = () => {
    const { t } = useTranslation();
    const userIsAuth = useSelector(currentUserIsAuth);

    return (
        <nav className={style.icons} aria-label={t('retro.desktop')}>
            {DESKTOP_ICONS.map((item) => {
                const labelKey = resolve(item.labelKey, userIsAuth);
                return (
                    <Link key={item.icon} className={style.dicon} href={resolve(item.href, userIsAuth)}>
                        <PixelIcon name={item.icon} size={32} />
                        <span>{t(labelKey)}</span>
                    </Link>
                );
            })}
        </nav>
    );
};
