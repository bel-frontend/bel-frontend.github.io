import type { GameDownload } from './api';

/** Ці засталіся ў тэксце незапоўненыя месцы шаблону (шматкроп’е ў канцы звычайнага сказа не лічыцца) */
export const hasBlanks = (body: string) => /(^|[\s—-])…\s*$/m.test(body);

/** Нарыс старонкі гульні: загалоўкі як ва ўсіх, вядомае ўжо ўпісана, «…» — дапісаць */
export const gameBodyTemplate = ({
    title,
    downloads,
    belarusian,
}: {
    title: string;
    downloads: GameDownload[];
    belarusian?: boolean;
}) => {
    const links = downloads.map(({ label, url }) => `[${label}](${url})`);
    const language =
        belarusian === undefined ? '…' : belarusian ? 'Ёсць.' : 'Пакуль няма.';

    return `**${title.trim() || '…'}** — …

## Чым цікавая

- …
- …
- …

## З чаго пачаць

…

## Дзе спампаваць

${links.length ? `${links.join(', ')}.` : '…'}

## Беларуская мова

${language}
`;
};
