'use client';
import '@/styles/index.scss';
import React from 'react';
import { Inter } from 'next/font/google';
import { ReduxProvider, ThemeRegistry, InitProvider } from '@/providers';
import Popups from '@/containers/Popups';
import '@/modules/i18next';
import Notifications from '@/containers/Notifications';
import { useSelector } from 'react-redux';
import { localeSelector, DEFAULT_LANG } from '@/modules/i18next';

// Кірыліца патрэбная для беларускага тэксту; зменная --font-inter выкарыстоўваецца ў --font-sans
const inter = Inter({ subsets: ['latin', 'cyrillic'], display: 'swap', variable: '--font-inter' });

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
        <html lang="be" suppressHydrationWarning>
            <head />
            <body className={`${inter.className} ${inter.variable}`} suppressHydrationWarning>
                <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
                <ReduxProvider>
                    <LayoutContent>{children}</LayoutContent>
                </ReduxProvider>
            </body>
        </html>
    );
}

export default RootLayout;
