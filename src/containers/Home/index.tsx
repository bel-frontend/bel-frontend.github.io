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

import moment from 'moment';
import { LatestNews } from '@/containers/News/LatestNews';
import { SHOWCASE_PROJECTS } from '@/constants/navigation';
import { DesktopIcons } from './components/retro/DesktopIcons';
import { EmptyNote, Explorer, ViewHead } from './components/retro/Explorer';
import { Hero } from './components/retro/Hero';
import { ArticleFile, FeaturedFile } from './components/retro/ArticleFile';
import { Pager } from './components/retro/Pager';
import { LiveWin } from './components/retro/LiveWin';
import { GamesWin } from './components/retro/GamesWin';
import { TranslationsWin } from '@/containers/Translations';
import {
    CommunityWin,
    CourseWin,
    ProjectsWin,
    SupportWin,
    TopicsWin,
} from './components/retro/SideWindows';

import style from './components/retro/home.module.scss';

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

    // Галоўны артыкул — апошні па даце. Замацаваныя ідуць першымі ў агульным спісе (з пазнакай 📌)
    // замацаваныя прыходзяць і асобным спісам, і ў агульным (з meta.isPinned) — збіраем без паўтораў
    const pinned: ArticleInterface[] = [...(pinnedArticles || []), ...articles.filter((article) => article.meta?.isPinned)]
        .filter((article, index, list) => list.findIndex((item) => item.id === article.id) === index);
    const pinnedIds = new Set(pinned.map((article) => article.id));
    const latest = articles.filter((article) => !pinnedIds.has(article.id));
    const allArticles: ArticleInterface[] = [...pinned, ...latest];
    const featured = isFiltered ? undefined : latest[0];
    const gridArticles = allArticles.filter((article) => article !== featured);
    const lastDate = articles[0]?.meta?.dateArticle;

    return (
        <div className={style.desktop}>
            <DesktopIcons />

            <div className={style.col}>
                <Explorer
                    tags={tags}
                    total={total}
                    shown={allArticles.length}
                    lastDate={lastDate ? moment(lastDate).format('DD.MM.YYYY') : null}
                    searchText={searchText}
                    tagFilter={tagsFilter}
                >
                    {isFiltered ? null : (
                        <Hero
                            stats={[
                                { value: total, labelKey: 'home.stat_articles' },
                                { value: tags.length, labelKey: 'home.stat_tags' },
                                { value: SHOWCASE_PROJECTS.length, labelKey: 'home.stat_projects' },
                            ]}
                        />
                    )}
                    {featured ? (
                        <>
                            <ViewHead title="retro.fresh" />
                            <FeaturedFile article={featured} />
                        </>
                    ) : null}
                    <ViewHead
                        id="all-articles"
                        title={searchText ? 'home.search_results' : 'retro.all_articles'}
                        titleOptions={{ query: searchText }}
                        aside="retro.sort_by_date"
                    />
                    {gridArticles.length ? (
                        <div className={style.grid}>
                            {gridArticles.map((article) => (
                                <ArticleFile key={article.id} article={article} />
                            ))}
                        </div>
                    ) : featured ? null : (
                        <EmptyNote text="home.no_articles" />
                    )}
                    <Pager total={total} size={Number(size)} page={Number(page) || DEFAULT_PAGE_NUM} />
                </Explorer>
            </div>

            <div className={`${style.col} ${style.side}`}>
                <LiveWin />
                <LatestNews />
                <GamesWin />
                <TranslationsWin />
                {/* абгорткі — каб «Класічны» выгляд мог змяніць парадак праз order */}
                <div className={style.sideProjects}>
                    <ProjectsWin />
                </div>
                <div className={style.sideTopics}>
                    <TopicsWin tags={tags} />
                </div>
                <div className={style.sideCourse}>
                    <CourseWin />
                </div>
                <div className={style.sideRest}>
                    <SupportWin />
                </div>
                <div className={style.sideRest}>
                    <CommunityWin />
                </div>
            </div>
        </div>
    );
};

export default Home;
