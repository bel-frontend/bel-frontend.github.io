/**
 * Дызайн-токены v2 (крыніца — design/v2/styles.css).
 * Тыя ж значэнні ёсць як CSS-зменныя ў src/styles/index.scss — мяняць разам.
 * Цёмная тэма — асноўная (па змаўчанні), светлая — дадатковая.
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
    sans: 'var(--font-inter), "Inter", -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, sans-serif',
    mono: 'ui-monospace, "SF Mono", "JetBrains Mono", Menlo, monospace',
});

export const designTypography = Object.freeze({
    fontFamily: designFont.sans,
    fontWeightRegular: 400,
    fontWeightMedium: 500,
    fontWeightSemibold: 600,
    fontWeightBold: 700,
    fontWeightHeavy: 800,
    h1: { fontSize: 'clamp(2rem, 1.4rem + 2.6vw, 3.4rem)', fontWeight: 800, lineHeight: 1.08, letterSpacing: '-0.035em' },
    h2: { fontSize: 'clamp(1.5rem, 1.2rem + 1.2vw, 2rem)', fontWeight: 700, lineHeight: 1.2, letterSpacing: '-0.025em' },
    h3: { fontSize: '1.25rem', fontWeight: 700, lineHeight: 1.3, letterSpacing: '-0.015em' },
    h4: { fontSize: '1.0625rem', fontWeight: 600, lineHeight: 1.35 },
    body: { fontSize: '1rem', lineHeight: 1.6 },
    small: { fontSize: '0.84rem', lineHeight: 1.5 },
});

export const designViewport = Object.freeze({
    ...designBreakpoints,
    isMobile: designBreakpoints.md - 1,
});

export const designShape = Object.freeze({
    borderRadius: 14,
    borderRadiusSm: 10,
    borderRadiusLg: 22,
    borderRadiusXl: 28,
    pill: 999,
});

export const designMotion = Object.freeze({
    ease: 'cubic-bezier(.2, .8, .2, 1)',
    fast: '150ms',
    base: '250ms',
    slow: '450ms',
});

export const designShadows = Object.freeze({
    card: '0 1px 2px rgba(13, 19, 36, .04), 0 8px 28px rgba(13, 19, 36, .06)',
    cardLg: '0 2px 4px rgba(13, 19, 36, .05), 0 22px 50px rgba(13, 19, 36, .12)',
    cardDark: '0 1px 2px rgba(0, 0, 0, .3), 0 12px 32px rgba(0, 0, 0, .35)',
    cardDarkLg: '0 2px 6px rgba(0, 0, 0, .35), 0 26px 60px rgba(0, 0, 0, .5)',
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
    dark: {
        primary: '#7b9cff',
        primaryHover: '#9cb4ff',
        secondary: '#2dd4bf',
        accent: '#f59e0b',
        link: '#7b9cff',
        linkHover: '#a9bfff',
        error: '#fb7185',
        backgroundDefault: '#070b16',
        backgroundPaper: '#0e1424',
        backgroundElevated: '#161e32',
        textPrimary: '#e8ecf5',
        textSecondary: '#97a1b6',
        border: 'rgba(160, 175, 210, 0.13)',
        selection: '#2dd4bf',
        header: 'rgba(7, 11, 22, 0.72)',
    },
    light: {
        primary: '#2f5bea',
        primaryHover: '#2449c8',
        secondary: '#0d9488',
        accent: '#f59e0b',
        link: '#2f5bea',
        linkHover: '#2449c8',
        error: '#dc3d62',
        backgroundDefault: '#f6f7fb',
        backgroundPaper: '#ffffff',
        backgroundElevated: '#eef1f7',
        textPrimary: '#0d1324',
        textSecondary: '#5b6478',
        border: 'rgba(13, 19, 36, 0.09)',
        selection: '#2f5bea',
        header: 'rgba(246, 247, 251, 0.75)',
    },
});
