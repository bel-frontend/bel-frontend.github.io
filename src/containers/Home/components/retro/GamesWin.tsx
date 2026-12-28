import Link from 'next/link';
import moment from 'moment';

import { Win } from '@/components/Retro';
import { fetchMediaVideos } from '@/modules/media/api';
import { API_URL, NEWS_REVALIDATE_SECONDS, fetchNewsList, formatNewsDate, getCategoryLabel } from '@/modules/news/api';

import style from './media.module.scss';

// Навіны дзвюх катэгорый адным запытам (?category=games,hardware)
const fetchGamesHardwareNews = async (limit: number) => {
    try {
        const res = await fetch(`${API_URL}/news?category=games,hardware&limit=${limit}`, {
            next: { revalidate: NEWS_REVALIDATE_SECONDS, tags: ['news'] },
        });
        if (res.ok) {
            const data = await res.json();
            return Array.isArray(data?.items) ? data.items : [];
        }
    } catch {
        // ніжэй — запасны варыянт
    }
    // стары бэкэнд не ведае некалькіх катэгорый
    const { items } = await fetchNewsList({ category: 'games', limit });
    return items;
};

/** «Гульні і жалеза»: відэа нашых каналаў пра гульні і тэхніку + навіны «Кораткі» гэтых катэгорый */
export const GamesWin = async () => {
    const [videos, news] = await Promise.all([
        fetchMediaVideos({ topics: ['games', 'hardware'], limit: 3 }),
        fetchGamesHardwareNews(4),
    ]);
    if (!videos.length && !news.length) {
        return null;
    }
    const [mainVideo, ...moreVideos] = videos;

    return (
        <Win icon="dice" title="Гульні і жалеза" collapsible active={false} className={style.games}>
            {mainVideo ? (
                <a className={style.video} href={mainVideo.url} target="_blank" rel="noopener noreferrer">
                    <span className={style.thumb}>
                        {/* у відэа з іншых сайтаў выявы можа не быць */}
                        {mainVideo.thumbnail ? <img src={mainVideo.thumbnail} alt="" loading="lazy" /> : null}
                        <span className={style.play} aria-hidden="true">
                            ▶
                        </span>
                    </span>
                    <b>{mainVideo.title}</b>
                    <small>
                        {mainVideo.channelTitle} · {moment(mainVideo.publishedAt).format('DD.MM.YYYY')}
                    </small>
                </a>
            ) : null}
            {moreVideos.length ? (
                <ul className={style.videoList}>
                    {moreVideos.map((video) => (
                        <li key={video._id}>
                            <a href={video.url} target="_blank" rel="noopener noreferrer">
                                {video.thumbnail ? (
                                    <img src={video.thumbnail} alt="" loading="lazy" />
                                ) : (
                                    <span className={style.noThumb} aria-hidden="true">
                                        ▶
                                    </span>
                                )}
                                <span>
                                    <b>{video.title}</b>
                                    <small>{video.channelTitle}</small>
                                </span>
                            </a>
                        </li>
                    ))}
                </ul>
            ) : null}
            {news.length ? (
                <ul className={style.newsList}>
                    {news.map((item: any) => (
                        <li key={item._id}>
                            <Link href={`/news/${item._id}`}>{item.title}</Link>
                            <small>
                                {getCategoryLabel(item.category)} · {formatNewsDate(item.publishedAt)}
                            </small>
                        </li>
                    ))}
                </ul>
            ) : null}
            <div className={`${style.more} ${style.moreRow}`}>
                {videos.length ? <Link href="/media">Усе відэа →</Link> : null}
                <Link href="/news?category=games">Навіны пра гульні →</Link>
                <Link href="/games">Гуляць →</Link>
                <Link href="/hardware">Жалеза →</Link>
            </div>
        </Win>
    );
};
