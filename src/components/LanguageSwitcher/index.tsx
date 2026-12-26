'use client';
import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { IconButton, Menu, MenuItem, Tooltip } from '@mui/material';
import LanguageIcon from '@mui/icons-material/Language';
import i18n, {
    useTranslation,
    saveLocaleAction,
    localeSelector,
    LANGUAGE_STORAGE_KEY,
} from '@/modules/i18next';

const languages = [
    { code: 'be', label: 'Беларуская' },
    { code: 'en', label: 'English' },
];

/** Змяняе мову ў i18next, redux і localStorage */
export const useChangeLanguage = () => {
    const dispatch = useDispatch();

    return React.useCallback(
        (langCode: string) => {
            i18n.changeLanguage(langCode);
            dispatch(saveLocaleAction(langCode));

            if (typeof window !== 'undefined') {
                try {
                    localStorage.setItem(LANGUAGE_STORAGE_KEY, langCode);
                } catch (error) {
                    console.warn('Error storing language preference:', error);
                }
            }
        },
        [dispatch],
    );
};

/** Кампактны пераключальнік BE / EN (шапка, меню раздзелаў, футэр) */
export const LanguageToggle = ({ className }: { className?: string }) => {
    const currentLocale = useSelector(localeSelector) || i18n.language;
    const changeLanguage = useChangeLanguage();
    const { t } = useTranslation();

    return (
        <div className={className} role="group" aria-label={t('nav.language')}>
            {languages.map((lang) => (
                <button
                    key={lang.code}
                    type="button"
                    lang={lang.code}
                    title={lang.label}
                    aria-pressed={lang.code === currentLocale}
                    onClick={() => changeLanguage(lang.code)}
                >
                    {lang.code.toUpperCase()}
                </button>
            ))}
        </div>
    );
};

export const LanguageSwitcher = () => {
    const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
    const currentLocale = useSelector(localeSelector) || i18n.language;

    const handleClick = (event: React.MouseEvent<HTMLElement>) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const changeLanguage = useChangeLanguage();

    const handleLanguageChange = (langCode: string) => {
        changeLanguage(langCode);
        handleClose();
    };

    const currentLanguage = languages.find(
        (lang) => lang.code === currentLocale,
    );
    const { t } = useTranslation();

    return (
        <>
            <Tooltip title={t('language_switcher.tooltip')}>
                <IconButton
                    onClick={handleClick}
                    size="large"
                    aria-label="language switcher"
                    color="inherit"
                >
                    <LanguageIcon />
                </IconButton>
            </Tooltip>
            <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={handleClose}
                anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'right',
                }}
                transformOrigin={{
                    vertical: 'top',
                    horizontal: 'right',
                }}
            >
                {languages.map((lang) => (
                    <MenuItem
                        key={lang.code}
                        onClick={() => handleLanguageChange(lang.code)}
                        selected={lang.code === currentLocale}
                    >
                        {lang.label}
                    </MenuItem>
                ))}
            </Menu>
        </>
    );
};

export default LanguageSwitcher;
