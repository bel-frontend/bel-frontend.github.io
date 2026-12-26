'use client';
import React from 'react';
import { Container } from '@mui/material';
import { useSelector } from 'react-redux';
import { usePathname } from 'next/navigation';

import { Footer } from '@/components';
import { Taskbar } from '@/components/Taskbar';
import { Win } from '@/components/Retro';
import { currentUserIsAuth } from '@/modules/auth';
import { useTranslation } from '@/modules/i18next';
import { MAIN_NAV, findPageWindow, isNavItemActive } from '@/constants/navigation';

import style from './style.module.scss';

/** Шырыня акна старонкі пад шырыню старога кантэйнера MUI */
const WINDOW_WIDTH: Record<string, number> = { sm: 720, md: 980, lg: 1240, xl: 1440 };

const getPageWindow = (pathname: string) => {
    const page = findPageWindow(pathname);
    if (page) {
        return page;
    }
    const section = MAIN_NAV.find((item) => item.href !== '/' && isNavItemActive(item, pathname));
    return section
        ? { labelKey: section.labelKey, icon: section.icon, ownWindow: false }
        : { labelKey: '', icon: 'computer' as const, ownWindow: false };
};

/**
 * Рэтра-раскладка: «працоўны стол» з панэллю задач унізе.
 * Галоўная малюе свае вокны сама; іншыя старонкі жывуць у адным акне «C:\BEL-GEEK\…».
 */
export const Layout = ({ children, style: sx = {}, ...props }: any) => {
    const { showHeader = true, showFooter = true, maxWidth = 'md' } = props;
    const { t } = useTranslation();
    const userIsAuth = useSelector(currentUserIsAuth);
    const pathname = usePathname() || '/';
    const isHome = pathname === '/';
    const page = getPageWindow(pathname);
    const path = ['C:\\BEL-GEEK', page.labelKey ? t(page.labelKey) : null].filter(Boolean).join('\\');

    return (
        <>
            {showHeader !== false ? <Taskbar userIsAuth={Boolean(userIsAuth)} /> : null}
            {isHome ? (
                <main id="main" tabIndex={-1} className={style.main}>
                    {children}
                </main>
            ) : page.ownWindow ? (
                <main id="main" tabIndex={-1} className={`${style.main} ${style.page}`} style={{ maxWidth: 1280 }}>
                    {children}
                </main>
            ) : (
                <main
                    id="main"
                    tabIndex={-1}
                    className={`${style.main} ${style.page}`}
                    style={{ maxWidth: WINDOW_WIDTH[maxWidth] || WINDOW_WIDTH.md }}
                >
                    <Win as="div" titleAs="div" title={path} icon={page.icon} bodyClassName={style.paper}>
                        <Container maxWidth={maxWidth} sx={{ py: { xs: 2, md: 3 }, ...sx }}>
                            {children}
                        </Container>
                    </Win>
                </main>
            )}
            {showFooter ? <Footer /> : null}
        </>
    );
};
