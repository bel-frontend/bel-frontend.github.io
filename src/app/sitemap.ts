import { MetadataRoute } from 'next';
import { getDataWrapper } from '@/modules/apiRoutes';
import {
    getArticlesIdsRequest,
    getArticlesIdsSelector,
} from '@/modules/artickles';
import { fetchNewsList } from '@/modules/news/api';
import { fetchGames } from '@/modules/games/api';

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
    // спасылкі (kind=link) вядуць на іншыя сайты — у sitemap толькі ўбудаваныя
    const games = (await fetchGames()).filter((game) => game.kind === 'embed');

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
            lastModified: news[0]?.createdAt ? new Date(news[0].createdAt) : new Date(),
            changeFrequency: 'hourly',
            priority: 0.9,
        },
        {
            url: `${url}/games`,
            lastModified: new Date(),
            changeFrequency: 'weekly',
            priority: 0.6,
        },
        ...games.map((game) => ({
            url: `${url}/games/${game._id}`,
            lastModified: new Date(game.createdAt),
            changeFrequency: 'monthly' as const,
            priority: 0.5,
        })),
        {
            url: `${url}/media`,
            lastModified: new Date(),
            changeFrequency: 'daily',
            priority: 0.7,
        },
        ...news.map((item) => ({
            url: `${url}/news/${item._id}`,
            lastModified: new Date(item.createdAt),
            changeFrequency: 'monthly' as const,
            priority: 0.6,
        })),
        ...articles.map(({ artickle_id }: { artickle_id: number }) => ({
            url: `${url}/article/${artickle_id}`,
            lastModified: new Date(),
            changeFrequency: 'yearly',
            priority: 1,
        })),
    ];
}
