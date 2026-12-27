import { createElement } from 'react';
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

// Рэтра-сцяжок: утоплены квадрат 15×15 з піксельнай галачкай 7×7 (стылі — .r-check у index.scss)
const CHECK_PATH = 'M6 0h1v1h-1zM5 1h2v1h-2zM0 2h1v1h-1zM4 2h3v1h-3zM0 3h2v1h-2zM3 3h3v1h-3zM0 4h5v1h-5zM1 5h3v1h-3zM2 6h1v1h-1z';
const retroCheck = (checked: boolean) =>
    createElement(
        'span',
        { className: 'r-check', 'aria-hidden': true },
        checked
            ? createElement(
                  'svg',
                  { viewBox: '0 0 7 7', width: 7, height: 7, shapeRendering: 'crispEdges' },
                  createElement('path', { d: CHECK_PATH, fill: 'currentColor' }),
              )
            : null,
    );

const makeShadows = (card: string, cardLg: string): Shadows =>
    [
        'none',
        card,
        card,
        card,
        card,
        cardLg,
        ...Array(19).fill(cardLg),
    ] as Shadows;

const buildTheme = (mode: Mode) => {
    const p = designPalette[mode];
    const isDark = mode === 'dark';
    const brandSoft = isDark
        ? 'rgba(44, 95, 214, 0.25)'
        : 'rgba(0, 0, 128, 0.1)';
    const brandSoftStrong = isDark
        ? 'rgba(44, 95, 214, 0.4)'
        : 'rgba(0, 0, 128, 0.18)';
    const hover = isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.05)';
    // Рэтра-кнопка: шэры рэльеф, пры націсканні — «упалы»
    const retroButton = {
        borderRadius: 'var(--radius-sm)',
        color: 'var(--r-ink)',
        backgroundColor: 'var(--r-face)',
        boxShadow: designBevel.raised,
        border: 0,
        '&:hover': {
            backgroundColor: 'var(--r-face)',
            boxShadow: designBevel.raised,
            border: 0,
        },
        '&:active': { boxShadow: designBevel.pressed },
        '&.Mui-disabled': {
            color: 'var(--r-faint)',
            backgroundColor: 'var(--r-face)',
            boxShadow: designBevel.raised,
            border: 0,
        },
    };
    const retroWindow = {
        borderRadius: 'var(--radius)',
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
            secondary: {
                main: p.secondary,
                ...(isDark ? { contrastText: '#04201c' } : {}),
            },
            warning: { main: p.accent },
            error: { main: p.error },
            background: {
                default: p.backgroundDefault,
                paper: p.backgroundPaper,
            },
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
            fontFamily: 'var(--font-ui)',
            h1: { ...designTypography.h1 },
            h2: { ...designTypography.h2 },
            h3: { ...designTypography.h3 },
            h4: { ...designTypography.h4 },
            subtitle1: {
                fontSize: '1.1rem',
                fontWeight: designTypography.fontWeightSemibold,
            },
            subtitle2: {
                fontSize: '1.1rem',
                fontWeight: designTypography.fontWeightMedium,
                lineHeight: 1,
            },
            button: {
                textTransform: 'none',
                fontWeight: designTypography.fontWeightSemibold,
                letterSpacing: 0,
            },
        },
        components: {
            MuiButton: {
                defaultProps: {
                    disableRipple: true,
                    disableElevation: true,
                    color: 'secondary',
                },
                styleOverrides: {
                    root: {
                        borderRadius: 'var(--radius-sm)',
                        minHeight: 28,
                        transition: 'none',
                    },
                    sizeLarge: { padding: '8px 22px', fontSize: '1rem' },
                    contained: retroButton,
                    outlined: retroButton,
                    text: {
                        color: 'var(--r-ink)',
                        '&:hover': { backgroundColor: hover },
                    },
                },
            },
            MuiIconButton: {
                styleOverrides: {
                    root: {
                        borderRadius: 'var(--radius-sm)',
                        color: 'inherit',
                        '&:hover': { backgroundColor: hover },
                    },
                },
            },
            MuiChip: {
                styleOverrides: {
                    root: { borderRadius: 'var(--radius-sm)', fontWeight: 400 },
                    filled: {
                        backgroundColor: 'var(--r-face)',
                        color: 'var(--r-ink)',
                        boxShadow: designBevel.raised,
                    },
                    outlined: { borderColor: 'var(--r-lo)' },
                },
            },
            MuiPaper: {
                styleOverrides: {
                    root: {
                        backgroundImage: 'none',
                        backgroundColor: p.backgroundPaper,
                    },
                    rounded: { borderRadius: designShape.borderRadius },
                },
            },
            MuiCard: {
                styleOverrides: {
                    root: {
                        ...retroWindow,
                        backgroundColor: p.backgroundPaper,
                    },
                },
            },
            MuiMenu: {
                styleOverrides: {
                    paper: retroWindow,
                },
            },
            MuiMenuItem: {
                styleOverrides: {
                    root: {
                        borderRadius: 'var(--radius-sm)',
                        fontSize: 13,
                        '&:hover': {
                            backgroundColor: 'var(--r-sel)',
                            color: 'var(--r-sel-ink)',
                        },
                        '&.Mui-selected': { backgroundColor: brandSoftStrong },
                    },
                },
            },
            // Укладкі — як у дыялогу ўласцівасцей: выбраная ўкладка «вышэй» за астатнія
            MuiTabs: {
                styleOverrides: {
                    root: {
                        minHeight: 30,
                        borderBottom: '1px solid var(--r-hi)',
                        overflow: 'visible',
                    },
                    flexContainer: { gap: 2, alignItems: 'flex-end' },
                    indicator: { display: 'none' },
                    scroller: { overflow: 'visible !important' },
                },
            },
            MuiTab: {
                styleOverrides: {
                    root: {
                        minHeight: 26,
                        padding: '3px 12px',
                        textTransform: 'none',
                        fontWeight: 400,
                        fontSize: 13,
                        color: 'var(--r-ink)',
                        backgroundColor: 'var(--r-face)',
                        boxShadow:
                            'var(--bv-tab)',
                        '&.Mui-selected': {
                            minHeight: 30,
                            color: 'var(--r-ink)',
                            fontWeight: 700,
                            marginBottom: -1,
                        },
                    },
                },
            },
            MuiTableHead: {
                styleOverrides: {
                    root: {
                        '& .MuiTableCell-root': {
                            backgroundColor: 'var(--r-face)',
                            color: 'var(--r-ink)',
                            fontWeight: 400,
                            boxShadow: designBevel.raised,
                            borderBottom: 0,
                        },
                    },
                },
            },
            MuiTableCell: {
                styleOverrides: {
                    root: {
                        borderColor: 'var(--r-lo)',
                        borderBottomStyle: 'dotted',
                    },
                },
            },
            MuiTableRow: {
                styleOverrides: {
                    root: { '&:hover': { backgroundColor: brandSoft } },
                },
            },
            // Загаловак дыялога — сіняя стужка акна
            MuiDialogTitle: {
                styleOverrides: {
                    root: {
                        margin: 0,
                        padding: '2px 6px',
                        background: 'var(--r-title)',
                        color: 'var(--r-title-ink)',
                        fontSize: 13,
                        fontWeight: 700,
                        lineHeight: '20px',
                    },
                },
            },
            MuiDialogContent: {
                styleOverrides: { root: { padding: '14px 12px !important' } },
            },
            MuiDialogActions: {
                styleOverrides: { root: { padding: '0 12px 12px', gap: 6 } },
            },
            MuiDrawer: { styleOverrides: { paper: retroWindow } },
            MuiAlert: {
                styleOverrides: {
                    root: {
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--r-dk)',
                        boxShadow: 'var(--bv-drop)',
                    },
                },
            },
            MuiLinearProgress: {
                styleOverrides: {
                    root: {
                        height: 14,
                        borderRadius: 'var(--radius-sm)',
                        backgroundColor: 'var(--r-pane)',
                        boxShadow: designBevel.sunken,
                    },
                    bar: {
                        borderRadius: 'var(--radius-sm)',
                        margin: 2,
                        background:
                            'repeating-linear-gradient(90deg, var(--r-sel) 0 8px, transparent 8px 10px)',
                    },
                },
            },
            MuiListItemButton: {
                styleOverrides: {
                    root: {
                        '&:hover': {
                            backgroundColor: 'var(--r-sel)',
                            color: 'var(--r-sel-ink)',
                        },
                    },
                },
            },
            MuiTooltip: {
                styleOverrides: {
                    tooltip: {
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '0.75rem',
                        backgroundColor: 'var(--r-note)',
                        color: 'var(--r-ink)',
                        border: '1px solid var(--r-dk)',
                    },
                },
            },
            MuiDialog: {
                styleOverrides: { paper: { ...retroWindow, padding: 3 } },
            },
            MuiOutlinedInput: {
                styleOverrides: {
                    root: {
                        borderRadius: 'var(--radius-sm)',
                        backgroundColor: p.backgroundPaper,
                        boxShadow: designBevel.sunken,
                        '& fieldset': { borderColor: 'transparent' },
                        '&:hover fieldset': { borderColor: p.textSecondary },
                        '&.Mui-focused fieldset': { borderColor: p.primary },
                    },
                    input: { color: p.textPrimary },
                    // DS-R11: подпіс стаіць над полем, таму выраз у рамцы пад яго не патрэбны
                    notchedOutline: {
                        top: 0,
                        '& legend': { display: 'none' },
                    },
                },
            },
            MuiInputLabel: {
                // DS-R11: подпіс заўсёды над полем, як у формах 90-х, а не ўнутры рамкі.
                // Рамку поля малюе box-shadow (рэльеф), і «выраз» MUI пад подпіс у ім не атрымліваецца.
                defaultProps: { shrink: true },
                styleOverrides: {
                    root: {
                        color: p.textSecondary,
                        '&.Mui-focused': { color: p.primary },
                    },
                    outlined: {
                        position: 'relative',
                        transform: 'none',
                        maxWidth: '100%',
                        marginBottom: 4,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        color: p.textPrimary,
                        fontSize: 13,
                        lineHeight: 1.3,
                        '&.Mui-focused': { color: p.textPrimary },
                        '&.Mui-error': { color: p.error },
                    },
                },
            },
            MuiSelect: {
                styleOverrides: { icon: { color: p.textSecondary } },
            },
            MuiToggleButton: {
                styleOverrides: {
                    root: {
                        textTransform: 'none',
                        borderRadius: 'var(--radius-sm)',
                        border: 0,
                        color: 'var(--r-ink)',
                        backgroundColor: 'var(--r-face)',
                        boxShadow: designBevel.raised,
                        '&.Mui-selected': {
                            color: 'var(--r-ink)',
                            fontWeight: 700,
                            backgroundColor: 'var(--r-face)',
                            boxShadow: designBevel.pressed,
                            '&:hover': { backgroundColor: 'var(--r-face)' },
                        },
                        '&:hover': { backgroundColor: 'var(--r-face)' },
                    },
                },
            },
            MuiSwitch: {
                styleOverrides: {
                    track: isDark ? { backgroundColor: '#2a3550' } : {},
                },
            },
            MuiCheckbox: {
                defaultProps: {
                    disableRipple: true,
                    icon: retroCheck(false),
                    checkedIcon: retroCheck(true),
                },
                styleOverrides: {
                    root: {
                        padding: 6,
                        color: 'var(--r-ink)',
                        '&.Mui-checked': { color: 'var(--r-ink)' },
                        '&:hover': { background: 'none' },
                    },
                },
            },
            MuiRadio: {
                styleOverrides: {
                    root: {
                        color: 'var(--r-ink)',
                        '&.Mui-checked': { color: 'var(--r-ink)' },
                    },
                },
            },
            MuiLink: { styleOverrides: { root: { color: p.link } } },
            MuiInputAdornment: { styleOverrides: { root: { marginRight: 0 } } },
            MuiFormControlLabel: {
                styleOverrides: {
                    root: { marginRight: 4, marginLeft: -6, alignItems: 'center' },
                    label: { color: p.textPrimary },
                },
            },
            MuiTypography: isDark
                ? { styleOverrides: { root: { color: p.textPrimary } } }
                : {},
            MuiSkeleton: {
                styleOverrides: {
                    root: {
                        borderRadius: 'var(--radius-sm)',
                        backgroundColor: isDark
                            ? 'rgba(160, 175, 210, 0.08)'
                            : 'rgba(0, 0, 0, 0.08)',
                    },
                },
            },
            MuiPaginationItem: {
                styleOverrides: {
                    root: {
                        borderRadius: 'var(--radius-sm)',
                        color: 'var(--r-ink)',
                        backgroundColor: 'var(--r-face)',
                        boxShadow: designBevel.raised,
                        '&.Mui-selected, &.Mui-selected:hover': {
                            color: 'var(--r-ink)',
                            backgroundColor: 'var(--r-face)',
                            fontWeight: 700,
                            boxShadow: designBevel.pressed,
                        },
                    },
                },
            },
        },
    };

    return createTheme(options);
};

export const darkTheme = buildTheme('dark');
export const lightTheme = buildTheme('light');

export const getTheme = (mode: Mode) =>
    mode === 'dark' ? darkTheme : lightTheme;

// Экспарт па змаўчанні — цёмная MUI-тэма для старых імпартаў. Рэжым па змаўчанні — светлы:
// DEFAULT_THEME_MODE у modules/theme (GEN-4, src/containers/layouts/SPEC.md)
const theme = darkTheme;
export default theme;
