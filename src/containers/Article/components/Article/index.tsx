'use client';
import React from 'react';
import Link from 'next/link';
import moment from 'moment';

import { MD, EditLink } from '@/components';
import { PixelIcon, Win, retro as r } from '@/components/Retro';
import { ArticleInterface } from '@/modules/artickles/types/article';
import { getReadingMinutes, stripMarkdown } from '@/modules/artickles/preview';
import { useTranslation } from '@/modules/i18next';

import Error from '../Error';
import { Comments } from '../Comments';
import { Reader } from '../Reader';
import readerStyle from '../Reader/style.module.scss';
import { ArticleLikeBar } from './ArticleLikeBar';
import style from './style.module.scss';

const initials = (name = '') =>
    name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join('') || '?';

const parseTags = (tags?: string[] | string) =>
    (Array.isArray(tags) ? tags : String(tags || '').split(','))
        .map((tag) => tag.trim())
        .filter(Boolean);

/** Старонка артыкула ў акне «Чытанка» */
const Article = ({ article, toolbarExtra }: { article: ArticleInterface; toolbarExtra?: React.ReactNode }) => {
    const { t } = useTranslation();
    if (!article) {
        return null;
    }

    const { meta, id, content = '', likes = 0 } = article;
    const title = meta?.title || '';
    const minutes = getReadingMinutes(content);
    // Анонс паказваем, толькі калі ён не паўтарае назву і пачатак тэксту
    const description = (meta?.description || '').trim();
    const lead =
        description && description !== title && !stripMarkdown(content).slice(0, 600).includes(description.slice(0, 60))
            ? description
            : '';
    const date = meta?.dateArticle ? moment(meta.dateArticle) : null;
    const tags = parseTags(meta?.tags);

    return (
        <Reader
            title={title}
            minutes={minutes}
            contentKey={content}
            toolbarExtra={toolbarExtra ?? <EditLink id={id} meta={meta} />}
            after={
                <>
                    <Win as="div" titleAs="div" icon="chat" title={t('retro.guestbook')} active={false}>
                        <div className={style.guestbook}>
                            <Comments articleId={id} articleAuthorId={article?.user_id || meta?.user_id} />
                        </div>
                    </Win>
                </>
            }
        >
            <nav className={readerStyle.crumbs} aria-label={t('retro.breadcrumbs')}>
                <Link href="/">Bel-Geek</Link>
                <span aria-hidden="true">›</span>
                <Link href="/#articles">{t('nav.articles')}</Link>
                <span aria-hidden="true">›</span>
                <span>{title}</span>
            </nav>

            <h1 className={readerStyle.title}>{title}</h1>
            {lead ? <p className={readerStyle.lead}>{lead}</p> : null}

            <div className={readerStyle.byline}>
                <span className={readerStyle.ava} aria-hidden="true">
                    {initials(meta?.author)}
                </span>
                <b>{meta?.author}</b>
                {date ? <time dateTime={date.toISOString()}>{date.format('DD.MM.YYYY')}</time> : null}
                <span>{t('retro.read_time', { count: minutes })}</span>
                {likes ? <span>♥ {likes}</span> : null}
                {tags.length ? (
                    <span className={readerStyle.tags}>
                        {tags.map((tag) => (
                            <Link key={tag} href={`/?tags=${encodeURIComponent(tag)}#articles`}>
                                {tag}
                            </Link>
                        ))}
                    </span>
                ) : null}
            </div>

            <MD className={style.MD_view}>{content}</MD>

            <ArticleLikeBar articleId={id} likesCount={likes} />

            <div className={`${r.raised} ${readerStyle.props}`}>
                <PixelIcon name="info" size={40} />
                <div>
                    <b>{t('retro.properties')}</b>
                    <p>
                        {t('retro.prop_author')}: {meta?.author}
                        {date ? (
                            <>
                                <br />
                                {t('retro.prop_date')}: {date.format('DD.MM.YYYY')}
                            </>
                        ) : null}
                        <br />
                        {t('retro.prop_size', { count: content.length })}
                    </p>
                    <div className={readerStyle.actions}>
                        <Error artickleId={id} />
                        <Link className={r.btn} href="/editor/add">
                            ✎ {t('footer.become_author')}
                        </Link>
                    </div>
                </div>
            </div>
        </Reader>
    );
};

export default Article;
