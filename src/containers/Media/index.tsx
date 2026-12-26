import Link from 'next/link';

import {
    MEDIA_TOPIC_LIST,
    fetchMediaChannels,
    fetchMediaVideosPage,
    getMediaTopicLabel,
    isMediaTopic,
} from '@/modules/media/api';
import news from '@/containers/News/style.module.scss';

import { ChannelList } from './components/ChannelList';
import { LiveNow } from './components/LiveNow';
import { VideoCard } from './components/VideoCard';
import { mediaHref } from './href';
import style from './style.module.scss';

export const VIDEOS_PER_PAGE = 12;

/** /media: хто ў эфіры, відэа нашых каналаў з фільтрам па тэме, збоку — спіс каналаў */
const MediaPage = async ({
    page,
    topic,
    channel,
}: {
    page: number;
    topic?: string;
    channel?: string;
}) => {
    const activeTopic = isMediaTopic(topic) ? topic : undefined;
    const [{ items, total }, channels] = await Promise.all([
        fetchMediaVideosPage({
            topics: activeTopic ? [activeTopic] : undefined,
            channel,
            page,
            limit: VIDEOS_PER_PAGE,
        }),
        fetchMediaChannels(),
    ]);
    const totalPages = Math.ceil(total / VIDEOS_PER_PAGE);
    const activeChannel = channel
        ? channels.find((item) => item._id === channel)
        : undefined;

    const from = Math.max(1, page - 2);
    const to = Math.min(totalPages, page + 2);
    const pages = Array.from(
        { length: Math.max(0, to - from + 1) },
        (_, i) => from + i,
    );

    return (
        <div className={`${news.page} ${style.page}`}>
            <header className={news.pageHeader}>
                <p className={news.eyebrow}>
                    Супольнасць · Гульні · Жалеза · Стрымы
                </p>
                <h1 className={news.pageTitle}>
                    {activeTopic
                        ? `Відэа: ${getMediaTopicLabel(activeTopic)}`
                        : 'Відэа і стрымы'}
                </h1>
                <p className={news.lead}>
                    Трансляцыі і відэа ўдзельнікаў супольнасці на YouTube і
                    Twitch. Каналы і відэа адбірае адміністрацыя сайта.
                </p>
            </header>

            <LiveNow />

            <div className={style.layout}>
                <section
                    className={style.section}
                    aria-labelledby="media-videos"
                >
                    <h2 id="media-videos" className={style.heading}>
                        {activeChannel
                            ? `Відэа канала «${activeChannel.title}»`
                            : 'Відэа'}
                    </h2>
                    <nav aria-label="Тэмы відэа" className={news.categories}>
                        <Link
                            href={mediaHref({ channel })}
                            className={news.chipLarge}
                            aria-current={!activeTopic ? 'page' : undefined}
                        >
                            Усе
                        </Link>
                        {MEDIA_TOPIC_LIST.map(({ id, label }) => (
                            <Link
                                key={id}
                                href={mediaHref({ topic: id, channel })}
                                className={news.chipLarge}
                                aria-current={
                                    activeTopic === id ? 'page' : undefined
                                }
                            >
                                {label}
                            </Link>
                        ))}
                        {activeChannel ? (
                            <Link
                                href={mediaHref({ topic: activeTopic })}
                                className={news.chipLarge}
                            >
                                ✕ {activeChannel.title}
                            </Link>
                        ) : null}
                    </nav>

                    {items.length ? (
                        <div className={style.grid}>
                            {items.map((video) => (
                                <VideoCard key={video._id} video={video} />
                            ))}
                        </div>
                    ) : (
                        <p className={news.empty}>
                            Відэа пакуль няма. Зазірніце крыху пазней.
                        </p>
                    )}

                    {totalPages > 1 ? (
                        <nav
                            aria-label="Старонкі відэа"
                            className={news.pagination}
                        >
                            {page > 1 ? (
                                <Link
                                    href={mediaHref({
                                        topic: activeTopic,
                                        channel,
                                        page: page - 1,
                                    })}
                                    rel="prev"
                                >
                                    ← Навейшыя
                                </Link>
                            ) : null}
                            {pages.map((p) => (
                                <Link
                                    key={p}
                                    href={mediaHref({
                                        topic: activeTopic,
                                        channel,
                                        page: p,
                                    })}
                                    aria-current={
                                        p === page ? 'page' : undefined
                                    }
                                >
                                    {p}
                                </Link>
                            ))}
                            {page < totalPages ? (
                                <Link
                                    href={mediaHref({
                                        topic: activeTopic,
                                        channel,
                                        page: page + 1,
                                    })}
                                    rel="next"
                                >
                                    Старэйшыя →
                                </Link>
                            ) : null}
                        </nav>
                    ) : null}
                </section>

                <aside className={style.aside}>
                    <ChannelList
                        channels={channels}
                        activeChannelId={activeChannel?._id}
                    />
                </aside>
            </div>

            <p className={style.note}>
                Відэа і трансляцыі вядуць удзельнікі супольнасці і выказваюць
                асабістую думку. Хочаце, каб ваш канал быў тут? Напішыце нам
                праз <Link href="/contacts">кантакты</Link>.
            </p>
        </div>
    );
};

export default MediaPage;
