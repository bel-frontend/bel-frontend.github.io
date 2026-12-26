import { createTheme, Shadows, ThemeOptions } from '@mui/material/styles';
import {
    designBreakpoints,
    designMotion,
    designPalette,
    designShape,
    designShadows,
    designTypography,
} from './tokens';

type Mode = 'light' | 'dark';

const makeShadows = (card: string, cardLg: string): Shadows =>
    ['none', card, card, card, card, cardLg, ...Array(19).fill(cardLg)] as Shadows;

const buildTheme = (mode: Mode) => {
    const p = designPalette[mode];
    const isDark = mode === 'dark';
    const brandSoft = isDark ? 'rgba(123, 156, 255, 0.14)' : 'rgba(47, 91, 234, 0.10)';
    const brandSoftStrong = isDark ? 'rgba(123, 156, 255, 0.24)' : 'rgba(47, 91, 234, 0.16)';
    const hover = isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(13, 19, 36, 0.04)';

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
                    root: {
                        borderRadius: 12,
                        transition: `transform ${designMotion.fast} ${designMotion.ease}, background-color ${designMotion.base}, box-shadow ${designMotion.base}, border-color ${designMotion.base}`,
                        '&:active': { transform: 'scale(0.97)' },
                    },
                    sizeLarge: { borderRadius: 14, padding: '10px 22px', fontSize: '1rem' },
                    outlined: { borderColor: p.border, color: p.textPrimary, '&:hover': { borderColor: p.primary, backgroundColor: hover } },
                },
            },
            MuiIconButton: {
                styleOverrides: { root: { borderRadius: 12, '&:hover': { backgroundColor: hover } } },
            },
            MuiChip: {
                styleOverrides: {
                    root: { borderRadius: designShape.pill, fontWeight: 600 },
                    filled: { backgroundColor: brandSoft, color: p.primary },
                    outlined: { borderColor: p.border },
                },
            },
            MuiPaper: {
                styleOverrides: {
                    root: { backgroundImage: 'none', backgroundColor: p.backgroundPaper },
                    rounded: { borderRadius: designShape.borderRadius },
                },
            },
            MuiCard: {
                styleOverrides: {
                    root: {
                        backgroundColor: p.backgroundPaper,
                        border: `1px solid ${p.border}`,
                        borderRadius: designShape.borderRadiusLg,
                    },
                },
            },
            // Светлая шапка застаецца сіняй да рэдызайну шапкі (этап 2): лагатып белы
            MuiAppBar: isDark
                ? {
                      styleOverrides: {
                          colorPrimary: {
                              // шкляная шапка: напаўпразрысты фон + blur
                              backgroundColor: p.header,
                              backdropFilter: 'saturate(160%) blur(16px)',
                              color: p.textPrimary,
                              borderBottom: `1px solid ${p.border}`,
                          },
                      },
                  }
                : {},
            MuiMenu: {
                styleOverrides: {
                    paper: { backgroundColor: isDark ? p.backgroundElevated : p.backgroundPaper, border: `1px solid ${p.border}` },
                },
            },
            MuiMenuItem: {
                styleOverrides: {
                    root: {
                        borderRadius: designShape.borderRadiusSm,
                        margin: '0 6px',
                        '&:hover': { backgroundColor: brandSoft },
                        '&.Mui-selected': { backgroundColor: brandSoftStrong },
                    },
                },
            },
            MuiTabs: {
                styleOverrides: { root: { borderColor: p.border }, indicator: { height: 2, borderRadius: 2 } },
            },
            MuiTab: {
                styleOverrides: { root: { textTransform: 'none', fontWeight: 600 } },
            },
            MuiTableCell: { styleOverrides: { root: { borderColor: p.border } } },
            MuiTableRow: { styleOverrides: { root: { '&:hover': { backgroundColor: hover } } } },
            MuiTooltip: {
                styleOverrides: { tooltip: { borderRadius: designShape.borderRadiusSm, fontSize: '0.8rem' } },
            },
            MuiDialog: {
                styleOverrides: { paper: { borderRadius: designShape.borderRadiusLg, border: `1px solid ${p.border}` } },
            },
            MuiOutlinedInput: {
                styleOverrides: {
                    root: {
                        borderRadius: 12,
                        backgroundColor: isDark ? p.backgroundElevated : p.backgroundPaper,
                        '& fieldset': { borderColor: p.border },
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
