'use client';
import React from 'react';
import Link from 'next/link';
import Drawer from '@mui/material/Drawer';
import SearchIcon from '@mui/icons-material/Search';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';

import { SECTION_LINKS, PROJECT_LINKS, isNavItemActive } from '@/constants/navigation';
import { useTranslation } from '@/modules/i18next';
import { LanguageToggle } from '@/components/LanguageSwitcher';

import style from './style.module.scss';

interface MobileMenuProps {
    open: boolean;
    onClose: () => void;
    pathname: string;
    userIsAuth: boolean;
    isAdmin: boolean;
    onSearch: (text: string) => void;
    onLogout: () => void;
}

/** Bottom sheet з усімі раздзеламі (мабільная версія) */
export const MobileMenu = ({
    open,
    onClose,
    pathname,
    userIsAuth,
    isAdmin,
    onSearch,
    onLogout,
}: MobileMenuProps) => {
    const { t } = useTranslation();
    const [text, setText] = React.useState('');

    return (
        <Drawer
            anchor="bottom"
            open={open}
            onClose={onClose}
            PaperProps={{ className: style.sheet }}
        >
            <div className={style.sheetHead}>
                <span className={style.grip} aria-hidden="true" />
                <b>{t('nav.sections')}</b>
                <button
                    type="button"
                    className={style.iconBtn}
                    aria-label={t('nav.close_menu')}
                    onClick={onClose}
                >
                    <CloseRoundedIcon fontSize="small" />
                </button>
            </div>

            <form
                className={`${style.search} ${style.sheetSearch}`}
                role="search"
                onSubmit={(event) => {
                    event.preventDefault();
                    onSearch(text);
                    onClose();
                }}
            >
                <SearchIcon className={style.searchIcon} aria-hidden="true" />
                <input
                    type="search"
                    value={text}
                    onChange={(event) => setText(event.target.value)}
                    placeholder={t('nav.search_placeholder')}
                    aria-label={t('nav.search')}
                />
            </form>

            <nav className={style.sheetLinks} aria-label={t('nav.sections')}>
                {SECTION_LINKS.map((item) => {
                    const active = isNavItemActive(item, pathname);
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            onClick={onClose}
                            className={active ? style.sheetActive : undefined}
                            aria-current={active ? 'page' : undefined}
                        >
                            {t(item.labelKey)}
                        </Link>
                    );
                })}
                {userIsAuth ? (
                    <>
                        <Link href="/profile" onClick={onClose}>
                            {t('header.menu.profile')}
                        </Link>
                        {isAdmin ? (
                            <Link href="/admin" onClick={onClose}>
                                {t('header.menu.admin')}
                            </Link>
                        ) : null}
                        <button
                            type="button"
                            onClick={() => {
                                onClose();
                                onLogout();
                            }}
                        >
                            {t('header.menu.logout')}
                        </button>
                    </>
                ) : (
                    <>
                        <Link href="/login" onClick={onClose}>
                            {t('header.menu.login')}
                        </Link>
                        <Link href="/register" onClick={onClose}>
                            {t('header.menu.register')}
                        </Link>
                    </>
                )}
            </nav>

            <div className={style.sheetProjects}>
                <span>{t('nav.projects')}</span>
                {PROJECT_LINKS.slice(0, 3).map((project) => (
                    <a
                        key={project.href}
                        href={project.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ '--c': project.color } as React.CSSProperties}
                    >
                        {project.label}
                    </a>
                ))}
            </div>

            <div className={style.sheetRow}>
                <LanguageToggle className={style.lang} />
                <Link
                    className={style.write}
                    href={userIsAuth ? '/editor/add' : '/login'}
                    onClick={onClose}
                >
                    {t('nav.write_article')}
                </Link>
            </div>
        </Drawer>
    );
};
