import Link from 'next/link';

import { fetchMediaVideos } from '@/modules/media/api';
import { fetchNewsList } from '@/modules/news/api';
import news from '@/containers/News/style.module.scss';
import media from '@/containers/Media/style.module.scss';
import { NewsCard } from '@/containers/News/components/NewsCard';
import { VideoCard } from '@/containers/Media/components/VideoCard';

import { EmptyNote } from './CatalogSection';
import style from '../style.module.scss';
import type { SectionProps } from './types';

/** Відэа старэйшыя за гэты тэрмін у стужку не трапляюць */
export const FRESH_VIDEO_DAYS = 7;
const NEWS_LIMIT = 9;

/** Стужка: спачатку свежыя відэа пра гульні (важнейшыя), потым навіны катэгорыі «Гульні» */
export const FeedSection = async ({ section }: SectionProps) => {
    const since = Date.now() - FRESH_VIDEO_DAYS * 24 * 60 * 60 * 1000;
    const [videos, { items: newsItems }] = await Promise.all([
        fetchMediaVideos({ topics: ['games'], limit: 12 }),
        fetchNewsList({ category: 'games', limit: NEWS_LIMIT }),
    ]);
    const freshVideos = videos
        .filter((video) => new Date(video.publishedAt).getTime() >= since)
        .slice(0, 6);

    if (!freshVideos.length && !newsItems.length) {
        return <EmptyNote text={section.empty} />;
    }

    return (
        <>
            {freshVideos.length ? (
                // media.page — для стыляў VideoCard (яны прывязаныя да старонкі /media)
                <section
                    className={`${style.block} ${media.page}`}
                    aria-labelledby="games-videos"
                >
                    <h2 id="games-videos" className={style.blockTitle}>
                        Відэа за тыдзень
                        <Link href="/media?topic=games">Усе відэа →</Link>
                    </h2>
                    <div className={media.grid}>
                        {freshVideos.map((video) => (
                            <VideoCard key={video._id} video={video} />
                        ))}
                    </div>
                </section>
            ) : null}

            {newsItems.length ? (
                <section className={style.block} aria-labelledby="games-news">
                    <h2 id="games-news" className={style.blockTitle}>
                        Навіны
                        <Link href="/news?category=games">
                            Усе навіны пра гульні →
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
