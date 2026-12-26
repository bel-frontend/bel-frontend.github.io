import Link from 'next/link';

import { fetchMediaVideos } from '@/modules/media/api';
import { fetchNewsList } from '@/modules/news/api';
import { TopicFeed as TopicFeedConfig } from '@/modules/topics/feeds';
import news from '@/containers/News/style.module.scss';
import media from '@/containers/Media/style.module.scss';
import { NewsCard } from '@/containers/News/components/NewsCard';
import { VideoCard } from '@/containers/Media/components/VideoCard';

import style from './style.module.scss';

/** Відэа старэйшыя за гэты тэрмін у стужку не трапляюць */
export const FRESH_VIDEO_DAYS = 7;
const VIDEOS_SHOWN = 6;
const NEWS_LIMIT = 9;

/** Стужка адной тэмы: спачатку свежыя відэа (важнейшыя), потым навіны «Кораткі» гэтай катэгорыі */
export const TopicFeed = async ({
    feed,
    empty,
}: {
    feed: TopicFeedConfig;
    empty?: string;
}) => {
    const since = Date.now() - FRESH_VIDEO_DAYS * 24 * 60 * 60 * 1000;
    const [videos, { items: newsItems }] = await Promise.all([
        fetchMediaVideos({ topics: [feed.videoTopic], limit: 12 }),
        fetchNewsList({ category: feed.newsCategory, limit: NEWS_LIMIT }),
    ]);
    const freshVideos = videos
        .filter((video) => new Date(video.publishedAt).getTime() >= since)
        .slice(0, VIDEOS_SHOWN);

    if (!freshVideos.length && !newsItems.length) {
        return <p className={news.empty}>{empty ?? feed.empty}</p>;
    }

    return (
        <>
            {freshVideos.length ? (
                // media.page — для стыляў VideoCard (яны прывязаныя да старонкі /media)
                <section
                    className={`${style.block} ${media.page}`}
                    aria-labelledby={`${feed.id}-videos`}
                >
                    <h2 id={`${feed.id}-videos`} className={style.title}>
                        Відэа за тыдзень
                        <Link href={`/media?topic=${feed.videoTopic}`}>
                            Усе відэа {feed.about} →
                        </Link>
                    </h2>
                    <div className={media.grid}>
                        {freshVideos.map((video) => (
                            <VideoCard key={video._id} video={video} />
                        ))}
                    </div>
                </section>
            ) : null}

            {newsItems.length ? (
                <section
                    className={style.block}
                    aria-labelledby={`${feed.id}-news`}
                >
                    <h2 id={`${feed.id}-news`} className={style.title}>
                        Навіны
                        <Link href={`/news?category=${feed.newsCategory}`}>
                            Усе навіны {feed.about} →
                        </Link>
                    </h2>
                    <div className={news.grid}>
                        {newsItems.map((item) => (
                            <NewsCard key={item._id} item={item} />
                        ))}
                    </div>
                </section>
            ) : null}
        </>
    );
};
