import { MetadataRoute } from 'next';
import { getDataWrapper } from '@/modules/apiRoutes';
import {
    getArticlesIdsRequest,
    getArticlesIdsSelector,
} from '@/modules/artickles';
import { fetchNewsList } from '@/modules/news/api';
import { fetchGames, gameHref, hasOwnPage } from '@/modules/games/api';
import { GAME_SECTIONS, gameSectionHref } from '@/modules/games/sections';
import { MEDIA_SECTIONS, mediaSectionHref } from '@/modules/media/sections';
import { TOPIC_FEEDS } from '@/modules/topics/feeds';
import { authorHref, fetchAuthorSlugs } from '@/modules/authors/api';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const { articles = [] } = await getDataWrapper(
        {
            requestAction: getArticlesIdsRequest,
            resultSelector: getArticlesIdsSelector,
            onSuccess: () => {},
        },
        {},
    );

    const { items: news } = await fetchNewsList({ limit: 50 });
    // у sitemap — толькі запісы са сваёй старонкай (гульня ў акне або тэкст пра праект)
    const games = (await fetchGames()).filter(hasOwnPage);
    const authors = await fetchAuthorSlugs();

    const url = 'https://bel-geek.com';

    return [
        {
            url: `${url}/`,
            lastModified: new Date(),
            changeFrequency: 'yearly',
            priority: 1,
        },
        {
            url: `${url}/contacts`,
            lastModified: new Date(),
            changeFrequency: 'yearly',
            priority: 1,
        },
        {
            url: `${url}/news`,
            lastModified: news[0]?.createdAt
                ? new Date(news[0].createdAt)
                : new Date(),
            changeFrequency: 'hourly',
            priority: 0.9,
        },
        ...GAME_SECTIONS.map((section) => ({
            url: `${url}${gameSectionHref(section)}`,
            lastModified: new Date(),
            changeFrequency:
                section.kind === 'feed'
                    ? ('daily' as const)
                    : ('weekly' as const),
            priority: 0.6,
        })),
        ...games.map((game) => ({
            url: `${url}${gameHref(game)}`,
            lastModified: new Date(game.createdAt),
            changeFrequency: 'monthly' as const,
            priority: 0.5,
        })),
        ...MEDIA_SECTIONS.map(({ id }) => ({
            url: `${url}${mediaSectionHref(id)}`,
            lastModified: new Date(),
            changeFrequency: 'daily' as const,
            priority: 0.7,
        })),
        // старонкі тэматычных стужак (зараз «Жалеза»)
        ...Object.values(TOPIC_FEEDS).flatMap((feed) =>
            'page' in feed
                ? [
                      {
                          url: `${url}${feed.page.path}`,
                          lastModified: new Date(),
                          changeFrequency: 'daily' as const,
                          priority: 0.7,
                      },
                  ]
                : [],
        ),
        ...news.map((item) => ({
            url: `${url}/news/${item._id}`,
            lastModified: new Date(item.createdAt),
            changeFrequency: 'monthly' as const,
            priority: 0.6,
        })),
        ...authors.map((author) => ({
            url: `${url}${authorHref(author.slug)}`,
            lastModified: author.updated_at ? new Date(author.updated_at) : new Date(),
            changeFrequency: 'weekly' as const,
            priority: 0.5,
        })),
        ...articles.map(({ artickle_id }: { artickle_id: number }) => ({
            url: `${url}/article/${artickle_id}`,
            lastModified: new Date(),
            changeFrequency: 'yearly',
            priority: 1,
        })),
    ];
}
