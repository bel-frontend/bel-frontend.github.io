'use client';
import React from 'react';
import Link from 'next/link';
import HomeRoundedIcon from '@mui/icons-material/HomeRounded';
import SchoolRoundedIcon from '@mui/icons-material/SchoolRounded';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';

import { useTranslation } from '@/modules/i18next';

import style from './style.module.scss';

/** Ніжняя панэль на мабільнай версіі. Навін тут няма: гэта дадатак, а не аснова сайта. */
export const TabBar = ({ pathname, userIsAuth }: { pathname: string; userIsAuth: boolean }) => {
    const { t } = useTranslation();

    const items = [
        {
            href: '/',
            label: t('nav.home'),
            Icon: HomeRoundedIcon,
            active: pathname === '/' || pathname.startsWith('/article'),
        },
        {
            href: '/lessons',
            label: t('nav.lessons'),
            Icon: SchoolRoundedIcon,
            active: pathname.startsWith('/lessons'),
        },
        {
            href: userIsAuth ? '/editor/add' : '/login',
            label: t('nav.write'),
            Icon: AddRoundedIcon,
            active: pathname.startsWith('/editor'),
        },
        {
            href: userIsAuth ? '/profile' : '/login',
            label: t('nav.me'),
            Icon: PersonRoundedIcon,
            active: ['/profile', '/login', '/register'].some((p) => pathname.startsWith(p)),
        },
    ];

    return (
        <nav className={style.tabbar} aria-label={t('nav.main_nav')}>
            {items.map(({ href, label, Icon, active }) => (
                <Link
                    key={label}
                    href={href}
                    className={active ? style.tabActive : undefined}
                    aria-current={active ? 'page' : undefined}
                >
                    <Icon fontSize="small" aria-hidden="true" />
                    {label}
                </Link>
            ))}
        </nav>
    );
};
