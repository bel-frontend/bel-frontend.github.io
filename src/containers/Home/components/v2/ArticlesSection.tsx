'use client';
import React from 'react';
import Link from 'next/link';
import { useSelector } from 'react-redux';
import AddIcon from '@mui/icons-material/Add';

import { currentUserIsAuth } from '@/modules/auth';
import { useTranslation } from '@/modules/i18next';
import { TagCloudItem } from '@/modules/artickles/types/article';

import { TagsCloud } from '../TagsCloud';
import style from './home.module.scss';

export const ArticlesSection = ({
    children,
    searchText,
    showTags,
    tags,
    empty = false,
}: {
    children: React.ReactNode;
    searchText?: string;
    showTags: boolean;
    tags: TagCloudItem[];
    empty?: boolean;
}) => {
    const { t } = useTranslation();
    const userIsAuth = useSelector(currentUserIsAuth);

    return (
        <section className={style.section} id="articles">
            <div className={style.sectionHead}>
                <div>
                    <h2>
                        {searchText
                            ? t('home.search_results', { query: searchText })
                            : t('home.articles_title')}
                    </h2>
                    <p>{t('home.articles_subtitle')}</p>
                </div>
                <Link
                    className={`${style.btn} ${style.btnGhost}`}
                    href={userIsAuth ? '/editor/add' : '/login'}
                >
                    <AddIcon fontSize="small" />
                    {t('home.write_own')}
                </Link>
            </div>
            {showTags ? (
                <div className={style.tagsFilter}>
                    <TagsCloud tags={tags} />
                </div>
            ) : null}
            {empty ? <p className={style.empty}>{t('home.no_articles')}</p> : null}
            {children}
        </section>
    );
};
