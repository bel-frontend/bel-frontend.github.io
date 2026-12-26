'use client';
import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import useMediaQuery from '@mui/material/useMediaQuery';

import {
    MAIN_NAV,
    findPageWindow,
    isNavItemActive,
} from '@/constants/navigation';
import { useTranslation } from '@/modules/i18next';
import { LanguageToggle } from '@/components/LanguageSwitcher';
import { PixelIcon, retro as r } from '@/components/Retro';
import {
    themeModeSelector,
    setThemeModeAction,
    getEffectiveThemeMode,
} from '@/modules/theme';

import { guardLinkClick } from '@/modules/leaveGuard';
import { APPS, toggleApp, useApps } from '@/modules/apps';
import { toggleDesignStyle, useDesignStyle } from '@/modules/design';
import { useLiveStreams } from '@/modules/media/live';
import { StartMenu } from './StartMenu';
import style from './style.module.scss';

const pad = (value: number) => String(value).padStart(2, '0');

/** Гадзіннік у трэі: толькі на кліенце, каб не было разыходжання з SSR */
const Clock = () => {
    const [now, setNow] = React.useState<Date | null>(null);

    React.useEffect(() => {
        setNow(new Date());
        const timer = window.setInterval(() => setNow(new Date()), 15_000);
        return () => window.clearInterval(timer);
    }, []);

    if (!now) {
        return <span className={style.clock}>--:--</span>;
    }
    return (
        <time className={style.clock} dateTime={now.toISOString()}>
            {pad(now.getHours())}:{pad(now.getMinutes())}
        </time>
    );
};

/** «● LIVE», калі хтосьці з нашых стрымераў зараз у эфіры (дадзеныя — src/modules/media/live) */
const LiveBadge = () => {
    const { t } = useTranslation();
    const streams = useLiveStreams();
    if (!streams.length) {
        return null;
    }
    const label = t('retro.media_live_tray', {
        names: streams.map((stream) => stream.channelTitle).join(', '),
    });
    return (
        <Link
            className={style.live}
            href="/#live"
            title={label}
            aria-label={label}
            onClick={guardLinkClick}
        >
            <span aria-hidden="true" />
            LIVE
        </Link>
    );
};

/** Рэтра ці «Класічны» выгляд (src/modules/design) */
const DesignButton = () => {
    const { t } = useTranslation();
    const design = useDesignStyle();
    const label = t(
        design === 'classic'
            ? 'retro.design_to_retro'
            : 'retro.design_to_classic',
    );

    return (
        <button
            type="button"
            className={style.trayBtn}
            title={label}
            aria-label={label}
            onClick={toggleDesignStyle}
        >
            <PixelIcon name="palette" />
        </button>
    );
};

const ThemeButton = () => {
    const dispatch = useDispatch();
    const { t } = useTranslation();
    const themeMode = useSelector(themeModeSelector);
    const prefersDark = useMediaQuery('(prefers-color-scheme: dark)');
    const isDark = getEffectiveThemeMode(themeMode, prefersDark) === 'dark';
    const label = t(isDark ? 'retro.theme_to_light' : 'retro.theme_to_dark');

    return (
        <button
            type="button"
            className={style.trayBtn}
            title={label}
            aria-label={label}
            onClick={() =>
                dispatch(setThemeModeAction(isDark ? 'light' : 'dark'))
            }
        >
            {isDark ? '☾' : '☀'}
        </button>
    );
};

export const Taskbar = ({ userIsAuth }: { userIsAuth: boolean }) => {
    const pathname = usePathname() || '/';
    const { t } = useTranslation();
    const [startOpen, setStartOpen] = React.useState(false);
    const startRef = React.useRef<HTMLButtonElement>(null);
    const closeStart = React.useCallback(() => setStartOpen(false), []);

    React.useEffect(() => {
        setStartOpen(false);
    }, [pathname]);

    const contextTask = findPageWindow(pathname);
    const { states, order } = useApps();

    return (
        <>
            <a className={style.skip} href="#main">
                {t('nav.skip_to_content')}
            </a>

            <div className={style.taskbar}>
                <button
                    ref={startRef}
                    type="button"
                    className={`${r.btn} ${style.start}`}
                    aria-haspopup="menu"
                    aria-expanded={startOpen}
                    aria-controls="start-menu"
                    aria-pressed={startOpen}
                    onClick={() => setStartOpen((open) => !open)}
                >
                    <span className={style.logo} aria-hidden="true">
                        BG
                    </span>
                    {t('retro.start')}
                </button>

                <nav className={style.tasks} aria-label={t('nav.main_nav')}>
                    {MAIN_NAV.map((item) => {
                        const active =
                            isNavItemActive(item, pathname) && !contextTask;
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={r.btn}
                                aria-current={active ? 'page' : undefined}
                                title={t(item.labelKey)}
                                onClick={guardLinkClick}
                            >
                                <PixelIcon name={item.icon} />
                                <span>{t(item.labelKey)}</span>
                            </Link>
                        );
                    })}
                    {contextTask ? (
                        <span
                            className={`${r.btn} ${style.current}`}
                            aria-current="page"
                        >
                            <PixelIcon name={contextTask.icon} />
                            <span>{t(contextTask.labelKey)}</span>
                        </span>
                    ) : null}
                    {APPS.filter((app) => states[app.id]).map((app) => (
                        <button
                            key={app.id}
                            type="button"
                            className={`${r.btn} ${style.app}`}
                            aria-pressed={
                                states[app.id] === 'open' &&
                                order[order.length - 1] === app.id
                            }
                            title={t(app.titleKey)}
                            onClick={() => toggleApp(app.id)}
                        >
                            <PixelIcon name={app.icon} />
                            <span>{t(app.titleKey)}</span>
                        </button>
                    ))}
                </nav>

                <div className={style.tray}>
                    <LiveBadge />
                    <LanguageToggle className={style.lang} />
                    <ThemeButton />
                    <DesignButton />
                    <Clock />
                </div>
            </div>

            <StartMenu
                open={startOpen}
                userIsAuth={userIsAuth}
                pathname={pathname}
                anchorRef={startRef}
                onClose={closeStart}
            />
        </>
    );
};

export default Taskbar;
