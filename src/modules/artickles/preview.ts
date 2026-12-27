/**
 * Даныя для картак артыкулаў, вылічаныя з markdown.
 * У спісе API аддае поўны `content`, асобнага поля вокладкі часта няма.
 */
import { toHttps } from '@/utils/toHttps';
import { ArticleInterface } from './types/article';

const MD_IMAGE = /!\[[^\]]*\]\(\s*([^)\s]+)[^)]*\)/;
const WORDS_PER_MINUTE = 200;

/** Вокладка: поле ў meta або першая выява ў тэксце. http → https, каб не было mixed content. */
export const getArticleCover = (article: ArticleInterface): string | undefined => {
    const { meta, content } = article;
    const url = meta?.cover || meta?.previewImage || meta?.image || content?.match(MD_IMAGE)?.[1];
    return url && toHttps(url);
};

/** Тэкст без markdown-разметкі */
export const stripMarkdown = (markdown = '') =>
    markdown
        .replace(/```[\s\S]*?```/g, ' ')
        .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
        .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
        .replace(/<[^>]+>/g, ' ')
        .replace(/^[>#\-*+\s|]+/gm, '')
        .replace(/[*_`~|]/g, '')
        .replace(/\s+/g, ' ')
        .trim();

/** Кароткі ўрывак для карткі. Апісанне не бяром, калі яно проста паўтарае загаловак. */
export const getArticleExcerpt = (article: ArticleInterface, maxLength = 170) => {
    const { meta, content } = article;
    const description = meta?.description?.trim();
    const text =
        description && description !== meta?.title?.trim() ? description : stripMarkdown(content);
    if (text.length <= maxLength) {
        return text;
    }
    const cut = text.slice(0, maxLength);
    return `${cut.slice(0, cut.lastIndexOf(' ') > 0 ? cut.lastIndexOf(' ') : maxLength)}…`;
};

export const getReadingMinutes = (content = '') =>
    Math.max(1, Math.round(stripMarkdown(content).split(' ').length / WORDS_PER_MINUTE));
