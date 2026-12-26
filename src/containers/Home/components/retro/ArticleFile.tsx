'use client';
import React from 'react';
import Link from 'next/link';
import moment from 'moment';

import { ArticleInterface } from '@/modules/artickles/types/article';
import { getArticleCover, getArticleExcerpt, getReadingMinutes } from '@/modules/artickles/preview';
import { useTranslation } from '@/modules/i18next';
import { PixelIcon, retro as r } from '@/components/Retro';

import style from './home.module.scss';

const FALLBACK_TONES = ['toneA', 'toneB', 'toneC', 'toneD'];

/** Колер «вокладкі» для артыкула без выявы: стабільны для аднаго id */
const toneFor = (id = '') =>
    FALLBACK_TONES[id.split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % FALLBACK_TONES.length];

const Thumb = ({ article, eager, children }: { article: ArticleInterface; eager?: boolean; children?: React.ReactNode }) => {
    const cover = getArticleCover(article);
    return (
        <div className={`${style.thumb} ${cover ? '' : style[toneFor(article.id)]}`}>
            {cover ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={cover} alt="" loading={eager ? 'eager' : 'lazy'} />
            ) : (
                <PixelIcon name="doc" size={48} className={style.thumbIcon} />
            )}
            {children}
        </div>
    );
};

/** Артыкул як «файл» у акне «Правадыра» */
export const ArticleFile = ({ article }: { article: ArticleInterface }) => {
    const { t } = useTranslation();
    const { meta, id, likes, content } = article;
    if (!meta) {
        return null;
    }

    return (
        <Link href={`/article/${id}`} className={style.file}>
            <Thumb article={article}>
                {meta.isPinned ? (
                    <span className={`${r.note} ${style.thumbTag}`} title={t('home.pinned_label')}>
                        📌 <span className={style.hideM}>{t('home.pinned_label')}</span>
                    </span>
                ) : null}
            </Thumb>
            <b>{meta.title}</b>
            <small>
                {[meta.author, t('home.read_minutes', { count: getReadingMinutes(content) }), likes ? `♥ ${likes}` : null]
                    .filter(Boolean)
                    .join(' · ')}
            </small>
        </Link>
    );
};

/** Галоўны артыкул: вялікая вокладка і анонс */
export const FeaturedFile = ({ article }: { article: ArticleInterface }) => {
    const { t } = useTranslation();
    const { meta, id, likes, content } = article;
    if (!meta) {
        return null;
    }
    const date = meta.dateArticle ? moment(meta.dateArticle).format('DD.MM.YYYY') : null;
    const excerpt = getArticleExcerpt(article, 220);

    return (
        <Link href={`/article/${id}`} className={style.featured}>
            <Thumb article={article} eager>
                {meta.isPinned ? <span className={`${r.note} ${style.thumbTag}`}>📌 {t('home.pinned_label')}</span> : null}
            </Thumb>
            <div className={style.featuredText}>
                {meta.tags?.length ? (
                    <div className={style.chips}>
                        {meta.tags.slice(0, 3).map((tag) => (
                            <span key={tag} className={r.chip}>
                                {tag}
                            </span>
                        ))}
                    </div>
                ) : null}
                <h2>{meta.title}</h2>
                {excerpt ? <span>{excerpt}</span> : null}
                <small>
                    {[meta.author, date, t('home.read_minutes', { count: getReadingMinutes(content) }), likes ? `♥ ${likes}` : null]
                        .filter(Boolean)
                        .join(' · ')}
                </small>
            </div>
        </Link>
    );
};
