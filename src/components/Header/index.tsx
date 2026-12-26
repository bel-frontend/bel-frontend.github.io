'use client';
import React from 'react';
import Link from 'next/link';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';

import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import SearchIcon from '@mui/icons-material/Search';
import AddIcon from '@mui/icons-material/Add';
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import AccountCircle from '@mui/icons-material/AccountCircle';
import LogoutIcon from '@mui/icons-material/Logout';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';

import { logoutAction, getCurrentUserSelector } from '@/modules/auth';
import { checkPermission } from '@/utils/permissions';
import { USER_ROLES } from '@/constants/users';
import { MAIN_NAV, isNavItemActive } from '@/constants/navigation';
import { useTranslation } from '@/modules/i18next';
import { LanguageToggle } from '@/components/LanguageSwitcher';
import ThemeToggle from '@/components/ThemeToggle';

import { MobileMenu } from './MobileMenu';
import { TabBar } from './TabBar';
import style from './style.module.scss';

const getInitial = (email?: string) => (email?.trim()[0] || '?').toUpperCase();

export const Header = ({ userIsAuth }: { userIsAuth?: boolean; [key: string]: unknown }) => {
    const dispatch = useDispatch();
    const router = useRouter();
    const pathname = usePathname() || '/';
    const searchParams = useSearchParams();
    const { t } = useTranslation();

    const currentUser: any = useSelector(getCurrentUserSelector);
    const isAdmin =
        Boolean(userIsAuth) &&
        checkPermission(currentUser, [USER_ROLES.ADMIN, USER_ROLES.SUPERADMIN]);

    const [search, setSearch] = React.useState(searchParams.get('searchText') ?? '');
    const [menuOpen, setMenuOpen] = React.useState(false);
    const [userAnchor, setUserAnchor] = React.useState<null | HTMLElement>(null);
    const searchRef = React.useRef<HTMLInputElement>(null);

    // ⌘K / Ctrl+K — фокус на пошук
    React.useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
                event.preventDefault();
                searchRef.current?.focus();
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, []);

    // Закрываем меню пры пераходзе на іншую старонку
    React.useEffect(() => {
        setMenuOpen(false);
        setUserAnchor(null);
    }, [pathname]);

    const submitSearch = (text: string) => {
        const query = text.trim();
        router.push(query ? `/?searchText=${encodeURIComponent(query)}` : '/');
    };

    const writeHref = userIsAuth ? '/editor/add' : '/login';

    return (
        <>
            <a className={style.skip} href="#main">
                {t('nav.skip_to_content')}
            </a>
            <header className={style.header}>
                <div className={style.wrap}>
                    <Link className={style.logo} href="/" aria-label="Bel-Geek">
                        <span className={style.logoMark} aria-hidden="true" />
                        <span className={style.logoText}>Bel-Geek</span>
                    </Link>

                    <nav className={style.nav} aria-label={t('nav.main_nav')}>
                        {MAIN_NAV.map((item) => {
                            const active = isNavItemActive(item, pathname);
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={active ? style.navActive : undefined}
                                    aria-current={active ? 'page' : undefined}
                                >
                                    {t(item.labelKey)}
                                </Link>
                            );
                        })}
                    </nav>

                    <form
                        className={style.search}
                        role="search"
                        onSubmit={(event) => {
                            event.preventDefault();
                            submitSearch(search);
                        }}
                    >
                        <SearchIcon className={style.searchIcon} aria-hidden="true" />
                        <input
                            ref={searchRef}
                            type="search"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder={t('nav.search_placeholder')}
                            aria-label={t('nav.search')}
                        />
                        <kbd aria-hidden="true">⌘K</kbd>
                    </form>

                    <span className={style.spacer} />

                    <LanguageToggle className={style.lang} />

                    <button
                        type="button"
                        className={`${style.iconBtn} ${style.mOnly}`}
                        aria-label={t('nav.open_menu')}
                        aria-expanded={menuOpen}
                        onClick={() => setMenuOpen(true)}
                    >
                        <MenuRoundedIcon fontSize="small" />
                    </button>

                    <ThemeToggle className={style.iconBtn} />

                    <Link className={style.write} href={writeHref}>
                        <AddIcon fontSize="small" />
                        {t('nav.write')}
                    </Link>

                    {userIsAuth ? (
                        <button
                            type="button"
                            className={style.user}
                            aria-label={t('nav.user_menu')}
                            aria-haspopup="true"
                            aria-expanded={Boolean(userAnchor)}
                            onClick={(event) => setUserAnchor(event.currentTarget)}
                        >
                            <span className={style.avatar}>{getInitial(currentUser?.email)}</span>
                        </button>
                    ) : (
                        <Link className={style.login} href="/login">
                            {t('header.menu.login')}
                        </Link>
                    )}
                </div>
            </header>

            <Menu
                anchorEl={userAnchor}
                open={Boolean(userAnchor)}
                onClose={() => setUserAnchor(null)}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
            >
                <MenuItem onClick={() => router.push('/profile')}>
                    <ListItemIcon>
                        <AccountCircle fontSize="small" />
                    </ListItemIcon>
                    {t('header.menu.profile')}
                </MenuItem>
                {isAdmin ? (
                    <MenuItem onClick={() => router.push('/admin')}>
                        <ListItemIcon>
                            <AdminPanelSettingsIcon fontSize="small" />
                        </ListItemIcon>
                        {t('header.menu.admin')}
                    </MenuItem>
                ) : null}
                <MenuItem
                    onClick={() => {
                        setUserAnchor(null);
                        dispatch(logoutAction());
                    }}
                >
                    <ListItemIcon>
                        <LogoutIcon fontSize="small" />
                    </ListItemIcon>
                    {t('header.menu.logout')}
                </MenuItem>
            </Menu>

            <MobileMenu
                open={menuOpen}
                onClose={() => setMenuOpen(false)}
                pathname={pathname}
                userIsAuth={Boolean(userIsAuth)}
                isAdmin={isAdmin}
                onSearch={submitSearch}
                onLogout={() => dispatch(logoutAction())}
            />
            <TabBar pathname={pathname} userIsAuth={Boolean(userIsAuth)} />
        </>
    );
};
