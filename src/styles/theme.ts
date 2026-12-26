import { createTheme, Shadows, ThemeOptions } from '@mui/material/styles';
import {
    designBreakpoints,
    designMotion,
    designPalette,
    designShape,
    designShadows,
    designTypography,
    designBevel,
} from './tokens';

type Mode = 'light' | 'dark';

const makeShadows = (card: string, cardLg: string): Shadows =>
    ['none', card, card, card, card, cardLg, ...Array(19).fill(cardLg)] as Shadows;

const buildTheme = (mode: Mode) => {
    const p = designPalette[mode];
    const isDark = mode === 'dark';
    const brandSoft = isDark ? 'rgba(44, 95, 214, 0.25)' : 'rgba(0, 0, 128, 0.1)';
    const brandSoftStrong = isDark ? 'rgba(44, 95, 214, 0.4)' : 'rgba(0, 0, 128, 0.18)';
    const hover = isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.05)';
    // Рэтра-кнопка: шэры рэльеф, пры націсканні — «упалы»
    const retroButton = {
        borderRadius: 0,
        color: 'var(--r-ink)',
        backgroundColor: 'var(--r-face)',
        boxShadow: designBevel.raised,
        border: 0,
        '&:hover': { backgroundColor: 'var(--r-face)', boxShadow: designBevel.raised, border: 0 },
        '&:active': { boxShadow: designBevel.pressed },
        '&.Mui-disabled': { color: 'var(--r-faint)', backgroundColor: 'var(--r-face)', boxShadow: designBevel.raised, border: 0 },
    };
    const retroWindow = {
        borderRadius: 0,
        border: 0,
        backgroundColor: 'var(--r-face)',
        color: 'var(--r-ink)',
        boxShadow: designBevel.window,
    };

    const options: ThemeOptions = {
        breakpoints: { values: { ...designBreakpoints } },
        shape: { borderRadius: designShape.borderRadius },
        palette: {
            mode,
            primary: {
                main: p.primary,
                // светлы #7b9cff у цёмнай тэме: MUI выбраў бы светлы тэкст (кантраст 2:1)
                ...(isDark ? { contrastText: '#070b16' } : {}),
            },
            secondary: { main: p.secondary, ...(isDark ? { contrastText: '#04201c' } : {}) },
            warning: { main: p.accent },
            error: { main: p.error },
            background: { default: p.backgroundDefault, paper: p.backgroundPaper },
            text: { primary: p.textPrimary, secondary: p.textSecondary },
            divider: p.border,
        },
        shadows: isDark
            ? makeShadows(designShadows.cardDark, designShadows.cardDarkLg)
            : makeShadows(designShadows.card, designShadows.cardLg),
        transitions: {
            easing: {
                easeInOut: designMotion.ease,
                easeOut: designMotion.ease,
                easeIn: 'cubic-bezier(.4, 0, 1, 1)',
                sharp: 'cubic-bezier(.4, 0, .6, 1)',
            },
        },
        typography: {
            fontFamily: designTypography.fontFamily,
            h1: { ...designTypography.h1 },
            h2: { ...designTypography.h2 },
            h3: { ...designTypography.h3 },
            h4: { ...designTypography.h4 },
            subtitle1: { fontSize: '1.1rem', fontWeight: designTypography.fontWeightSemibold },
            subtitle2: { fontSize: '1.1rem', fontWeight: designTypography.fontWeightMedium, lineHeight: 1 },
            button: { textTransform: 'none', fontWeight: designTypography.fontWeightSemibold, letterSpacing: 0 },
        },
        components: {
            MuiButton: {
                defaultProps: { disableRipple: true, disableElevation: true, color: 'secondary' },
                styleOverrides: {
                    root: { borderRadius: 0, minHeight: 28, transition: 'none' },
                    sizeLarge: { padding: '8px 22px', fontSize: '1rem' },
                    contained: retroButton,
                    outlined: retroButton,
                    text: { color: 'var(--r-ink)', '&:hover': { backgroundColor: hover } },
                },
            },
            MuiIconButton: {
                styleOverrides: { root: { borderRadius: 0, color: 'inherit', '&:hover': { backgroundColor: hover } } },
            },
            MuiChip: {
                styleOverrides: {
                    root: { borderRadius: 0, fontWeight: 400 },
                    filled: { backgroundColor: 'var(--r-face)', color: 'var(--r-ink)', boxShadow: designBevel.raised },
                    outlined: { borderColor: 'var(--r-lo)' },
                },
            },
            MuiPaper: {
                styleOverrides: {
                    root: { backgroundImage: 'none', backgroundColor: p.backgroundPaper },
                    rounded: { borderRadius: designShape.borderRadius },
                },
            },
            MuiCard: {
                styleOverrides: { root: { ...retroWindow, backgroundColor: p.backgroundPaper } },
            },
            MuiMenu: {
                styleOverrides: {
                    paper: retroWindow,
                },
            },
            MuiMenuItem: {
                styleOverrides: {
                    root: {
                        borderRadius: 0,
                        fontSize: 13,
                        '&:hover': { backgroundColor: 'var(--r-sel)', color: 'var(--r-sel-ink)' },
                        '&.Mui-selected': { backgroundColor: brandSoftStrong },
                    },
                },
            },
            MuiTabs: {
                styleOverrides: { root: { borderColor: p.border }, indicator: { height: 2, borderRadius: 0 } },
            },
            MuiTab: {
                styleOverrides: { root: { textTransform: 'none', fontWeight: 600 } },
            },
            MuiTableCell: { styleOverrides: { root: { borderColor: p.border } } },
            MuiTableRow: { styleOverrides: { root: { '&:hover': { backgroundColor: hover } } } },
            MuiTooltip: {
                styleOverrides: { tooltip: {
                        borderRadius: 0,
                        fontSize: '0.75rem',
                        backgroundColor: 'var(--r-note)',
                        color: 'var(--r-ink)',
                        border: '1px solid var(--r-dk)',
                    }, },
            },
            MuiDialog: {
                styleOverrides: { paper: retroWindow },
            },
            MuiOutlinedInput: {
                styleOverrides: {
                    root: {
                        borderRadius: 0,
                        backgroundColor: p.backgroundPaper,
                        boxShadow: designBevel.sunken,
                        '& fieldset': { borderColor: 'transparent' },
                        '&:hover fieldset': { borderColor: p.textSecondary },
                        '&.Mui-focused fieldset': { borderColor: p.primary },
                    },
                    input: { color: p.textPrimary },
                },
            },
            MuiInputLabel: {
                styleOverrides: { root: { color: p.textSecondary, '&.Mui-focused': { color: p.primary } } },
            },
            MuiSelect: {
                styleOverrides: { icon: { color: p.textSecondary } },
            },
            MuiToggleButton: {
                styleOverrides: {
                    root: {
                        textTransform: 'none',
                        color: p.textSecondary,
                        borderColor: p.border,
                        '&.Mui-selected': { backgroundColor: brandSoftStrong, color: p.primary, '&:hover': { backgroundColor: brandSoft } },
                        '&:hover': { backgroundColor: hover },
                    },
                },
            },
            MuiSwitch: {
                styleOverrides: { track: isDark ? { backgroundColor: '#2a3550' } : {} },
            },
            MuiCheckbox: { styleOverrides: { root: { color: p.textSecondary } } },
            MuiLink: { styleOverrides: { root: { color: p.link } } },
            MuiInputAdornment: { styleOverrides: { root: { marginRight: 0 } } },
            MuiFormControlLabel: {
                styleOverrides: { root: { marginRight: 4, alignItems: 'baseline' }, label: { color: p.textPrimary } },
            },
            MuiTypography: isDark ? { styleOverrides: { root: { color: p.textPrimary } } } : {},
            MuiSkeleton: {
                styleOverrides: { root: { backgroundColor: isDark ? 'rgba(160, 175, 210, 0.08)' : 'rgba(13, 19, 36, 0.06)' } },
            },
        },
    };

    return createTheme(options);
};

export const darkTheme = buildTheme('dark');
export const lightTheme = buildTheme('light');

export const getTheme = (mode: Mode) => (mode === 'dark' ? darkTheme : lightTheme);

// Цёмная тэма — па змаўчанні (REQUIREMENTS.md, GEN-4)
const theme = darkTheme;
export default theme;
