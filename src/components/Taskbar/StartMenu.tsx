'use client';
import React from 'react';
import Link from 'next/link';
import { openApp } from '@/modules/apps';
import { toggleDesignStyle, useDesignStyle } from '@/modules/design';
import { useRouter } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';

import {
    SECTION_LINKS,
    SUPPORT_URL,
    isNavItemActive,
} from '@/constants/navigation';
import { logoutAction, getCurrentUserSelector } from '@/modules/auth';
import { checkPermission } from '@/utils/permissions';
import { USER_ROLES } from '@/constants/users';
import { useTranslation } from '@/modules/i18next';
import { LanguageToggle } from '@/components/LanguageSwitcher';
import { PixelIcon, retro as r } from '@/components/Retro';
import { confirmLeave } from '@/modules/leaveGuard';

import style from './style.module.scss';

interface StartMenuProps {
    open: boolean;
    userIsAuth: boolean;
    pathname: string;
    anchorRef: React.RefObject<HTMLButtonElement>;
    onClose: () => void;
}

/** Меню «Пуск»: усе раздзелы, пошук, акаўнт */
export const StartMenu = ({
    open,
    userIsAuth,
    pathname,
    anchorRef,
    onClose,
}: StartMenuProps) => {
    const { t } = useTranslation();
    const design = useDesignStyle();
    const router = useRouter();
    const dispatch = useDispatch();
    const menuRef = React.useRef<HTMLDivElement>(null);
    const [search, setSearch] = React.useState('');

    const currentUser: any = useSelector(getCurrentUserSelector);
    const isAdmin =
        userIsAuth &&
        checkPermission(currentUser, [USER_ROLES.ADMIN, USER_ROLES.SUPERADMIN]);

    // Закрыць па Escape і па кліку па-за меню
    React.useEffect(() => {
        if (!open) {
            return undefined;
        }
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onClose();
                anchorRef.current?.focus();
            }
        };
        const onPointerDown = (event: PointerEvent) => {
            const target = event.target as Node;
            if (
                !menuRef.current?.contains(target) &&
                !anchorRef.current?.contains(target)
            ) {
                onClose();
            }
        };
        document.addEventListener('keydown', onKeyDown);
        document.addEventListener('pointerdown', onPointerDown);
        menuRef.current?.querySelector<HTMLInputElement>('input')?.focus();
        return () => {
            document.removeEventListener('keydown', onKeyDown);
            document.removeEventListener('pointerdown', onPointerDown);
        };
    }, [open, onClose, anchorRef]);

    const submitSearch = (event: React.FormEvent) => {
        event.preventDefault();
        const query = search.trim();
        if (!confirmLeave()) {
            return;
        }
        onClose();
        router.push(
            query ? `/?searchText=${encodeURIComponent(query)}#articles` : '/',
        );
    };

    return (
        <div
            ref={menuRef}
            id="start-menu"
            className={style.startmenu}
            hidden={!open}
            role="dialog"
            aria-label={t('retro.start_menu')}
        >
            <div className={style.band} aria-hidden="true">
                Bel<b>-Geek</b>
            </div>
            <div className={style.menuBody}>
                <form
                    className={style.menuSearch}
                    role="search"
                    onSubmit={submitSearch}
                >
                    <input
                        className={r.input}
                        type="search"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder={t('nav.search_placeholder')}
                        aria-label={t('nav.search')}
                    />
                    <button type="submit" className={`${r.btn} ${r.btnSmall}`}>
                        {t('nav.search')}
                    </button>
                </form>

                <nav aria-label={t('nav.sections')}>
                    {SECTION_LINKS.map((item) => (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={style.item}
                            aria-current={
                                isNavItemActive(item, pathname)
                                    ? 'page'
                                    : undefined
                            }
                            onClick={(event) => {
                                if (!confirmLeave()) {
                                    event.preventDefault();
                                    return;
                                }
                                onClose();
                            }}
                        >
                            <PixelIcon name={item.icon} size={24} />
                            {t(item.labelKey)}
                        </Link>
                    ))}
                </nav>

                <hr />

                <Link
                    className={style.item}
                    href={userIsAuth ? '/editor/add' : '/login'}
                    onClick={(event) => {
                        if (!confirmLeave()) {
                            event.preventDefault();
                            return;
                        }
                        onClose();
                    }}
                >
                    <PixelIcon name="pencil" size={24} />
                    {t('nav.write_article')}
                </Link>
                {userIsAuth ? (
                    <>
                        <Link
                            className={style.item}
                            href="/profile"
                            onClick={(event) => {
                                if (!confirmLeave()) {
                                    event.preventDefault();
                                    return;
                                }
                                onClose();
                            }}
                        >
                            <PixelIcon name="user" size={24} />
                            {t('retro.profile')}
                        </Link>
                        {isAdmin ? (
                            <Link
                                className={style.item}
                                href="/admin"
                                onClick={(event) => {
                                    if (!confirmLeave()) {
                                        event.preventDefault();
                                        return;
                                    }
                                    onClose();
                                }}
                            >
                                <PixelIcon name="computer" size={24} />
                                {t('retro.admin')}
                            </Link>
                        ) : null}
                    </>
                ) : (
                    <Link
                        className={style.item}
                        href="/login"
                        onClick={(event) => {
                            if (!confirmLeave()) {
                                event.preventDefault();
                                return;
                            }
                            onClose();
                        }}
                    >
                        <PixelIcon name="user" size={24} />
                        {t('header.menu.login')}
                    </Link>
                )}
                <button
                    type="button"
                    className={style.item}
                    onClick={() => {
                        onClose();
                        openApp('saper');
                    }}
                >
                    <PixelIcon name="mine" size={24} />
                    {t('retro.saper_title')}
                </button>
                <button type="button" className={style.item} onClick={toggleDesignStyle}>
                    <PixelIcon name="computer" size={24} />
                    {t(design === 'classic' ? 'retro.design_to_retro' : 'retro.design_to_classic')}
                </button>
                <a
                    className={style.item}
                    href={SUPPORT_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    <PixelIcon name="coffee" size={24} />
                    {t('footer.support')}
                </a>

                <hr />

                <div className={style.menuFoot}>
                    <LanguageToggle className={style.lang} />
                    {userIsAuth ? (
                        <button
                            type="button"
                            className={style.item}
                            onClick={() => {
                                onClose();
                                dispatch(logoutAction());
                            }}
                        >
                            <PixelIcon name="door" size={24} />
                            {t('retro.logout')}
                        </button>
                    ) : null}
                </div>
            </div>
        </div>
    );
};
