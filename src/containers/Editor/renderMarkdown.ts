import MarkdownIt from 'markdown-it';
import { SPOILER_MARKER } from '@/utils/spoiler';
import { toHttps } from '@/utils/toHttps';

const parser = new MarkdownIt({ typographer: true });

parser.core.ruler.after('inline', 'spoilers', (state) => {
    const spoilerLevels = new Set<number>();

    state.tokens.forEach((token, index, tokens) => {
        if (
            token.type === 'blockquote_close' &&
            spoilerLevels.delete(token.level)
        ) {
            token.tag = 'details';
        }

        if (token.type !== 'blockquote_open') return;

        const [paragraph, inline, paragraphEnd, body] = tokens.slice(
            index + 1,
            index + 5,
        );
        const marker = inline?.children?.[0];
        if (
            paragraph?.type !== 'paragraph_open' ||
            inline?.children?.length !== 1 ||
            marker?.type !== 'text' ||
            marker.content !== SPOILER_MARKER ||
            paragraphEnd?.type !== 'paragraph_close' ||
            !body ||
            body.nesting === -1
        ) {
            return;
        }

        spoilerLevels.add(token.level);
        token.tag = 'details';
        paragraph.tag = 'summary';
        paragraphEnd.tag = 'summary';
        marker.content = state.env.spoilerLabel;
    });

    return true;
});

parser.core.ruler.after('inline', 'https-images', (state) => {
    state.tokens.forEach(({ children }) =>
        children?.forEach((token) => {
            if (token.type === 'image') {
                token.attrSet('src', toHttps(token.attrGet('src') ?? ''));
            }
        }),
    );

    return true;
});

export function renderMarkdown(markdown: string, spoilerLabel: string) {
    return parser.render(markdown, { spoilerLabel });
}
