'use client';
import React from 'react';
import Link from 'next/link';
import moment from 'moment';
import FavoriteIcon from '@mui/icons-material/Favorite';
import PushPinIcon from '@mui/icons-material/PushPin';

import { ArticleInterface } from '@/modules/artickles/types/article';
import { getArticleCover, getArticleExcerpt, getReadingMinutes } from '@/modules/artickles/preview';
import { useTranslation } from '@/modules/i18next';

import style from './home.module.scss';

const COVER_GRADIENTS = ['gA', 'gB', 'gC', 'gD'];

/** Градыент для артыкула без вокладкі: стабільны для аднаго і таго ж id */
const gradientFor = (id = '') =>
    COVER_GRADIENTS[id.split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % COVER_GRADIENTS.length];

export const ArticleCard = ({
    article,
    featured = false,
}: {
    article: ArticleInterface;
    featured?: boolean;
}) => {
    const { t } = useTranslation();
    const { meta, id, likes, content } = article;
    if (!meta) {
        return null;
    }

    const cover = getArticleCover(article);
    const tags = (meta.tags || []).slice(0, featured ? 3 : 2);
    const date = meta.dateArticle ? moment(meta.dateArticle).format('D.MM.YYYY') : null;

    return (
        <Link
            href={`/article/${id}`}
            className={`${style.tile} ${style.card} ${featured ? style.feature : ''} ${meta.isPinned ? style.pinned : ''}`}
        >
            <div className={`${style.cover} ${style[gradientFor(id)]}`}>
                {cover ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={cover} alt="" loading={featured ? 'eager' : 'lazy'} />
                ) : null}
                {meta.isPinned ? (
                    <span className={style.coverChip}>
                        <PushPinIcon fontSize="inherit" />
                        {t('home.pinned_label')}
                    </span>
                ) : null}
            </div>
            <div className={style.cardBody}>
                {tags.length ? (
                    <div className={style.chips}>
                        {tags.map((tag) => (
                            <span key={tag} className={style.chip}>
                                {tag}
                            </span>
                        ))}
                    </div>
                ) : null}
                {featured ? <h2>{meta.title}</h2> : <h3>{meta.title}</h3>}
                <p>{getArticleExcerpt(article, featured ? 240 : 150)}</p>
                <div className={style.cardFoot}>
                    <span className={style.meta}>
                        <span className={style.avatar}>{(meta.author || '?').trim()[0]?.toUpperCase()}</span>
                        {meta.author}
                        {date ? <span className={style.dot} /> : null}
                        {date}
                        <span className={style.dot} />
                        {t('home.read_minutes', { count: getReadingMinutes(content) })}
                    </span>
                    {likes ? (
                        <span className={style.likes}>
                            <FavoriteIcon fontSize="inherit" />
                            {likes}
                        </span>
                    ) : null}
                </div>
            </div>
        </Link>
    );
};
