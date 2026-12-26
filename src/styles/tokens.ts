/**
 * Дызайн-токены рэтра-дызайну (крыніца — design/retro/retro.css).
 * Тыя ж значэнні ёсць як CSS-зменныя ў src/styles/index.scss — мяняць разам.
 * Цёмная («начная») схема — па змаўчанні, светлая — класічная.
 */

export const designBreakpoints = Object.freeze({
    xs: 0,
    sm: 600,
    md: 900,
    lg: 1200,
    xl: 1536,
});

export const designSpacing = Object.freeze({
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
});

export const designFont = Object.freeze({
    sans: 'Tahoma, Verdana, "Segoe UI", "DejaVu Sans", sans-serif',
    mono: '"Courier New", ui-monospace, "SF Mono", Menlo, monospace',
    pixel: 'var(--font-press-start), "Courier New", monospace',
});

export const designTypography = Object.freeze({
    fontFamily: designFont.sans,
    fontWeightRegular: 400,
    fontWeightMedium: 500,
    fontWeightSemibold: 600,
    fontWeightBold: 700,
    fontWeightHeavy: 800,
    h1: { fontSize: 'clamp(1.8rem, 1.3rem + 2vw, 2.6rem)', fontWeight: 700, lineHeight: 1.12, letterSpacing: '-0.01em' },
    h2: { fontSize: 'clamp(1.4rem, 1.2rem + 1vw, 1.8rem)', fontWeight: 700, lineHeight: 1.2, letterSpacing: 0 },
    h3: { fontSize: '1.2rem', fontWeight: 700, lineHeight: 1.3, letterSpacing: 0 },
    h4: { fontSize: '1.0625rem', fontWeight: 600, lineHeight: 1.35 },
    body: { fontSize: '1rem', lineHeight: 1.6 },
    small: { fontSize: '0.84rem', lineHeight: 1.5 },
});

export const designViewport = Object.freeze({
    ...designBreakpoints,
    isMobile: designBreakpoints.md - 1,
});

export const designShape = Object.freeze({
    // рэтра: прамыя вуглы паўсюль
    borderRadius: 0,
    borderRadiusSm: 0,
    borderRadiusLg: 0,
    borderRadiusXl: 0,
    pill: 0,
});

export const designMotion = Object.freeze({
    ease: 'cubic-bezier(.2, .8, .2, 1)',
    fast: '150ms',
    base: '250ms',
    slow: '450ms',
});

export const designShadows = Object.freeze({
    card: '4px 4px 0 rgba(0, 0, 0, .25)',
    cardLg: '6px 6px 0 rgba(0, 0, 0, .3)',
    cardDark: '4px 4px 0 rgba(0, 0, 0, .35)',
    cardDarkLg: '6px 6px 0 rgba(0, 0, 0, .45)',
});

/** Брэнд-колеры праектаў і платформаў (REQUIREMENTS.md, DS-4) */
export const designBrandColors = Object.freeze({
    goman: ['#10b981', '#0ea5e9'],
    dnd: ['#f97316', '#ef4444'],
    zaspa: ['#f59e0b', '#ec4899'],
    youtube: '#ff0033',
    twitch: '#9146ff',
});

export const designPalette = Object.freeze({
    // начная схема (па змаўчанні)
    dark: {
        primary: '#8cb6ff',
        primaryHover: '#b0ccff',
        secondary: '#39d0c0',
        accent: '#f59e0b',
        link: '#8cb6ff',
        linkHover: '#b0ccff',
        error: '#ff7b8a',
        backgroundDefault: '#0d1f2a',
        backgroundPaper: '#1b1d23',
        backgroundElevated: '#262830',
        textPrimary: '#e7e8ec',
        textSecondary: '#b4b7c0',
        border: 'rgba(160, 170, 190, 0.22)',
        selection: '#2c5fd6',
        header: '#3a3d46',
    },
    // класічная схема
    light: {
        primary: '#000080',
        primaryHover: '#1084d0',
        secondary: '#008080',
        accent: '#c89b00',
        link: '#0000ee',
        linkHover: '#551a8b',
        error: '#c00000',
        backgroundDefault: '#008080',
        backgroundPaper: '#ffffff',
        backgroundElevated: '#f3f3f3',
        textPrimary: '#000000',
        textSecondary: '#444444',
        border: 'rgba(0, 0, 0, 0.25)',
        selection: '#000080',
        header: '#c0c0c0',
    },
});

/** Рэльеф рэтра-вокнаў і кнопак (колеры — CSS-зменныя --r-*, яны мяняюцца з тэмай) */
export const designBevel = Object.freeze({
    raised:
        'inset -1px -1px var(--r-dk), inset 1px 1px var(--r-hi), inset -2px -2px var(--r-lo), inset 2px 2px var(--r-shade)',
    pressed:
        'inset -1px -1px var(--r-hi), inset 1px 1px var(--r-dk), inset -2px -2px var(--r-shade), inset 2px 2px var(--r-lo)',
    window:
        'inset -1px -1px var(--r-dk), inset 1px 1px var(--r-shade), inset -2px -2px var(--r-lo), inset 2px 2px var(--r-hi), 4px 4px 0 rgba(0, 0, 0, .25)',
    sunken:
        'inset -1px -1px var(--r-hi), inset 1px 1px var(--r-lo), inset -2px -2px var(--r-shade), inset 2px 2px var(--r-dk)',
});
