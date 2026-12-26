// 'use client';
import React from 'react';

import { ArticleInterface } from '@/modules/artickles/types/article';

import {
    getArticklesRequest,
    getArticklesSelector,
    getPinndedArticklesSelector,
    getPinnedArticlesRequest,
    getTagsCloudRequest,
    getTagsCloudSelector,
} from '@/modules/artickles';
import { getDataWrapper } from '@/modules/apiRoutes';
import { DEFAULT_LANG } from '@/modules/i18next';

import Pagination from './components/Pagination';
import { LatestNews } from '@/containers/News/LatestNews';
import { Hero } from './components/v2/Hero';
import { Bento } from './components/v2/Bento';
import { Showcase, SHOWCASE_PROJECTS_TOTAL } from './components/v2/Showcase';
import { ArticleCard } from './components/v2/ArticleCard';
import { ArticlesSection } from './components/v2/ArticlesSection';
import { Community } from './components/v2/Community';

import style from './style.module.scss';

const ARTICLES_PER_PAGE = 10;
const DEFAULT_PAGE_NUM = 1;

// Function to get current language from cookies or localStorage data
const getCurrentLanguage = (): string => {
    // try {
    //     const cookieStore = cookies();

    //     // Try to get from persist store in cookies
    //     const persistedState = cookieStore.get('persist:root')?.value;
    //     if (persistedState) {
    //         const parsed = JSON.parse(persistedState);
    //         if (parsed.locale) {
    //             const localeState = JSON.parse(parsed.locale);
    //             if (localeState.lang) {
    //                 return localeState.lang;
    //             }
    //         }
    //     }

    //     // Fallback to i18nextLng cookie
    //     const i18nextLng = cookieStore.get('i18nextLng')?.value;
    //     if (i18nextLng) {
    //         return i18nextLng;
    //     }
    // } catch (error) {
    //     console.warn('Error reading language from cookies:', error);
    // }

    // Дэфолт - беларуская мова
    return DEFAULT_LANG;
};

const Home = async ({
    searchParams: {
        searchText,
        page = DEFAULT_PAGE_NUM,
        size = ARTICLES_PER_PAGE,
        tags: tagsFilter,
    },
}: {
    [key: string]: any;
}) => {
    const currentLang = getCurrentLanguage();

    const res = await getDataWrapper(
        {
            requestAction: getArticklesRequest,
            resultSelector: getArticklesSelector,
        },
        {
            search: searchText,
            pageNum: page,
            pageSize: size,
            lang: currentLang,
            tags: tagsFilter || undefined,
        },
    );

    const {
        articles = [],
        total = 0,
    }: {
        articles: ArticleInterface[];
        total: number;
    } = res || {};

    const pinnedArticlesRes = await getDataWrapper(
        {
            requestAction: getPinnedArticlesRequest,
            resultSelector: getPinndedArticklesSelector,
        },
        { search: searchText, lang: currentLang },
    );

    const { articles: pinnedArticles } = pinnedArticlesRes || {};

    const tagsCloudRes = await getDataWrapper(
        {
            requestAction: getTagsCloudRequest,
            resultSelector: getTagsCloudSelector,
        },
        { lang: currentLang },
    );

    const { tags = [] } = tagsCloudRes || {};

    const isFiltered = Boolean(searchText || tagsFilter) || Number(page) !== DEFAULT_PAGE_NUM;

    // Галоўны артыкул у bento: першы замацаваны, інакш апошні
    const allArticles: ArticleInterface[] = [...(pinnedArticles || []), ...(articles || [])];
    const featured = isFiltered ? undefined : allArticles[0];
    const gridArticles = allArticles.filter((article) => article !== featured);

    return (
        <div className={style.home}>
            {isFiltered ? null : (
                <Hero
                    articlesTotal={total}
                    tagsTotal={tags.length}
                    projectsTotal={SHOWCASE_PROJECTS_TOTAL}
                />
            )}
            <div className={style.wrap}>
                {isFiltered ? null : <Bento featured={featured} tags={tags} />}
                {isFiltered ? null : <Showcase />}

                <ArticlesSection
                    searchText={searchText}
                    showTags={Boolean(tagsFilter || searchText)}
                    empty={!allArticles.length}
                    tags={tags}
                >
                    <div className={style.withSide}>
                        <div className={style.articles}>
                            <div className={style.cards}>
                                {gridArticles.map((article) => (
                                    <ArticleCard key={article.id} article={article} />
                                ))}
                            </div>
                            <div className={style.pager}>
                                <Pagination total={total} size={size} />
                            </div>
                        </div>
                        <aside className={style.side}>
                            <LatestNews />
                        </aside>
                    </div>
                </ArticlesSection>

                {isFiltered ? null : <Community />}
            </div>
        </div>
    );
};

export default Home;
