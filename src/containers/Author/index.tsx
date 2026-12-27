/**
 * Публічная старонка аўтара /author/[slug]: картка (аватар, псеўданім, «пра сябе», спасылкі)
 * і яго апублікаваныя артыкулы. Server component, даныя — modules/authors/api (ISR).
 * Сапраўднае імя, email і user_id не паказваем (POL-5).
 */
import Link from 'next/link';
import moment from 'moment';

import type { ArticleInterface } from '@/modules/artickles/types/article';
import { getArticleExcerpt, getReadingMinutes } from '@/modules/artickles/preview';
import { AUTHOR_PAGE_SIZE, authorHref } from '@/modules/authors/api';
import { findLinkKind } from '@/modules/authors/links';
import type { PublicAuthor } from '@/modules/authors/types';
import { PixelIcon, retro as r } from '@/components/Retro';

import style from './style.module.scss';

const initials = (name: string) =>
    name
        .split(/\s+/)
        .map((part) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();

const AuthorCard = ({ author }: { author: PublicAuthor }) => (
    <header className={`${r.raised} ${style.card}`}>
        {author.avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img className={style.avatar} src={author.avatar} alt="" />
        ) : (
            <span className={style.avatar} aria-hidden="true">
                {initials(author.displayName)}
            </span>
        )}
        <div className={style.info}>
            <h1 className={style.name}>{author.displayName}</h1>
            <p className={style.count}>Артыкулаў: {author.articlesCount}</p>
            {author.bio ? <p className={style.bio}>{author.bio}</p> : null}
            {author.links?.length ? (
                <ul className={style.links}>
                    {author.links.map((link) => {
                        const kind = findLinkKind(link.kind);
                        return (
                            <li key={link.url}>
                                <a className={r.btn} href={link.url} target="_blank" rel="noopener noreferrer me">
                                    <PixelIcon name={kind.icon} size={16} /> {kind.label}
                                </a>
                            </li>
                        );
                    })}
                </ul>
            ) : null}
        </div>
    </header>
);

const ArticleRow = ({ article }: { article: ArticleInterface }) => {
    const { meta, id, likes, content } = article;
    if (!meta) return null;
    const date = meta.dateArticle ? moment(meta.dateArticle).format('DD.MM.YYYY') : null;
    return (
        <li className={style.row}>
            <Link href={`/article/${id}`}>
                <b>{meta.title}</b>
            </Link>
            <span className={style.excerpt}>{getArticleExcerpt(article)}</span>
            <small>
                {[date, `${getReadingMinutes(content)} хв`, likes ? `♥ ${likes}` : null].filter(Boolean).join(' · ')}
            </small>
        </li>
    );
};

const Pager = ({ slug, page, total }: { slug: string; page: number; total: number }) => {
    const pages = Math.ceil(total / AUTHOR_PAGE_SIZE);
    if (pages <= 1) return null;
    const href = (n: number) => (n === 1 ? authorHref(slug) : `${authorHref(slug)}?page=${n}`);
    return (
        <nav className={style.pager} aria-label="Старонкі">
            {page > 1 ? (
                <Link className={r.btn} href={href(page - 1)}>
                    ← Навейшыя
                </Link>
            ) : null}
            <span>
                {page} / {pages}
            </span>
            {page < pages ? (
                <Link className={r.btn} href={href(page + 1)}>
                    Старэйшыя →
                </Link>
            ) : null}
        </nav>
    );
};

export const AuthorPage = ({
    author,
    articles,
    total,
    page,
}: {
    author: PublicAuthor;
    articles: ArticleInterface[];
    total: number;
    page: number;
}) => (
    <div className={style.page}>
        <AuthorCard author={author} />
        <section aria-labelledby="author-articles">
            <h2 id="author-articles" className={style.heading}>
                Артыкулы
            </h2>
            {articles.length ? (
                <ul className={style.list}>
                    {articles.map((article) => (
                        <ArticleRow key={article.id} article={article} />
                    ))}
                </ul>
            ) : (
                <p className={style.empty}>Пакуль няма апублікаваных артыкулаў.</p>
            )}
            <Pager slug={author.slug} page={page} total={total} />
        </section>
    </div>
);
