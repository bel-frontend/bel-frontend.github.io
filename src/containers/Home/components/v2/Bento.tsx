'use client';
import React from 'react';
import Link from 'next/link';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';

import { ArticleInterface, TagCloudItem } from '@/modules/artickles/types/article';
import { useTranslation } from '@/modules/i18next';
import { SUPPORT_URL } from '@/constants/navigation';

import { ArticleCard } from './ArticleCard';
import style from './home.module.scss';

const TOP_TAGS = 10;

export const Bento = ({ featured, tags }: { featured?: ArticleInterface; tags: TagCloudItem[] }) => {
    const { t } = useTranslation();
    const topTags = [...tags].sort((a, b) => b.count - a.count).slice(0, TOP_TAGS);

    return (
        <section className={style.bento}>
            {featured ? <ArticleCard article={featured} featured /> : null}

            <aside className={`${style.tile} ${style.topics}`}>
                <h3>{t('home.topics_title')}</h3>
                <div className={style.topicList}>
                    {topTags.map(({ tag, count }) => (
                        <Link key={tag} href={`/?tags=${encodeURIComponent(tag)}#articles`} className={style.pill}>
                            #{tag}
                            <span>{count}</span>
                        </Link>
                    ))}
                </div>
            </aside>

            <Link href="/lessons" className={`${style.tile} ${style.course}`}>
                <span className={style.chip}>{t('home.course_chip')}</span>
                <h3>{t('home.course_title')}</h3>
                <p>{t('home.course_text')}</p>
                <span className={`${style.btn} ${style.btnGhost}`}>
                    {t('home.course_cta')}
                    <ArrowForwardIcon fontSize="small" />
                </span>
            </Link>

            <a
                href={SUPPORT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={`${style.tile} ${style.support}`}
            >
                <span className={style.cup} aria-hidden="true">
                    ☕
                </span>
                <h3>{t('home.support_title')}</h3>
                <p>{t('home.support_text')}</p>
                <span className={`${style.btn} ${style.btnGhost}`}>Buy me a coffee</span>
            </a>
        </section>
    );
};
