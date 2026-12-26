'use client';
import '@/styles/index.scss';
import React from 'react';
import { Inter, Press_Start_2P } from 'next/font/google';
import { ReduxProvider, ThemeRegistry, InitProvider } from '@/providers';
import Popups from '@/containers/Popups';
import '@/modules/i18next';
import Notifications from '@/containers/Notifications';
import { useSelector } from 'react-redux';
import { localeSelector, DEFAULT_LANG } from '@/modules/i18next';

// Піксельны шрыфт для загалоўкаў рэтра-дызайну. Добра малюе кірыліцу (іншыя піксельныя — не).
// Асноўны шрыфт інтэрфейсу — сістэмны Tahoma/Verdana (--font-ui), яго не грузім.
const pixelFont = Press_Start_2P({
    weight: '400',
    subsets: ['latin', 'cyrillic'],
    display: 'swap',
    variable: '--font-press-start',
});

// Шрыфт «класічнага» выгляду (src/modules/design). Без preload: рэтра-выгляд яго не выкарыстоўвае
const interFont = Inter({
    subsets: ['latin', 'cyrillic'],
    display: 'swap',
    preload: false,
    variable: '--font-inter',
});

// Script to prevent theme flash - runs before React hydration
const themeInitScript = `
(function() {
    try {
        // па змаўчанні — цёмная тэма; 'system' — толькі калі карыстальнік выбраў сам
        var stored = localStorage.getItem('theme-mode');
        var mode = stored === 'light' ? 'light' : 'dark';
        if (stored === 'system') {
            mode = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        }
        document.body.classList.add(mode + '-mode');
        // выгляд «класічны» (src/modules/design)
        if (localStorage.getItem('design-style') === 'classic') {
            document.body.classList.add('design-classic');
        }
        // стужка падтрымкі схаваная карыстальнікам (src/components/SupportBar)
        if (Number(localStorage.getItem('support-bar-hidden-until')) > Date.now()) {
            document.documentElement.classList.add('support-bar-hidden');
        }
        // Add theme-loaded class after a small delay to enable transitions
        requestAnimationFrame(function() {
            document.body.classList.add('theme-loaded');
        });
    } catch (e) {}
})();
`;

function LayoutContent({ children }: { children: React.ReactNode }) {
    const currentLocale = useSelector(localeSelector);

    React.useEffect(() => {
        if (typeof document !== 'undefined') {
            document.documentElement.lang = currentLocale || DEFAULT_LANG;
        }
    }, [currentLocale]);

    return (
        <InitProvider>
            <ThemeRegistry options={{ key: 'mui' }}>
                {children}
                <Popups />
                <Notifications />
            </ThemeRegistry>
        </InitProvider>
    );
}

function RootLayout({
    children,
    ...props
}: {
    children: React.ReactNode;
    params: {
        [key: string]: string | string[] | undefined;
    };
}) {
    return (
        <html lang="be" className={`${pixelFont.variable} ${interFont.variable}`} suppressHydrationWarning>
            <head />
            <body suppressHydrationWarning>
                <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
                <ReduxProvider>
                    <LayoutContent>{children}</LayoutContent>
                </ReduxProvider>
            </body>
        </html>
    );
}

export default RootLayout;
