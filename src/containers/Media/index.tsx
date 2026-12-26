import Link from 'next/link';

import {
    MEDIA_TOPIC_LIST,
    fetchMediaChannels,
    fetchMediaVideosPage,
    getMediaTopicLabel,
    isMediaTopic,
    platformLabel,
} from '@/modules/media/api';
import news from '@/containers/News/style.module.scss';

import { LiveNow } from './components/LiveNow';
import { VideoCard } from './components/VideoCard';
import style from './style.module.scss';

export const VIDEOS_PER_PAGE = 12;

const buildHref = ({ topic, channel, page }: { topic?: string; channel?: string; page?: number }) => {
    const params = new URLSearchParams();
    if (topic) params.set('topic', topic);
    if (channel) params.set('channel', channel);
    if (page && page > 1) params.set('page', String(page));
    const query = params.toString();
    return query ? `/media?${query}` : '/media';
};

/** /media: хто ў эфіры, усе відэа нашых каналаў з фільтрам па тэме і спіс каналаў */
const MediaPage = async ({ page, topic, channel }: { page: number; topic?: string; channel?: string }) => {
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
    const activeChannel = channel ? channels.find((item) => item._id === channel) : undefined;

    const from = Math.max(1, page - 2);
    const to = Math.min(totalPages, page + 2);
    const pages = Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);

    return (
        <div className={`${news.page} ${style.page}`}>
            <header className={news.pageHeader}>
                <p className={news.eyebrow}>Супольнасць · Гульні · Жалеза · Стрымы</p>
                <h1 className={news.pageTitle}>
                    {activeTopic ? `Відэа: ${getMediaTopicLabel(activeTopic)}` : 'Відэа і стрымы'}
                </h1>
                <p className={news.lead}>
                    Трансляцыі і відэа ўдзельнікаў супольнасці на YouTube і Twitch. Каналы і відэа адбірае
                    адміністрацыя сайта.
                </p>
            </header>

            <LiveNow />

            <section className={style.section} aria-labelledby="media-videos">
                <h2 id="media-videos" className={style.heading}>
                    {activeChannel ? `Відэа канала «${activeChannel.title}»` : 'Відэа'}
                </h2>
                <nav aria-label="Тэмы відэа" className={news.categories}>
                    <Link
                        href={buildHref({ channel })}
                        className={news.chipLarge}
                        aria-current={!activeTopic ? 'page' : undefined}
                    >
                        Усе
                    </Link>
                    {MEDIA_TOPIC_LIST.map(({ id, label }) => (
                        <Link
                            key={id}
                            href={buildHref({ topic: id, channel })}
                            className={news.chipLarge}
                            aria-current={activeTopic === id ? 'page' : undefined}
                        >
                            {label}
                        </Link>
                    ))}
                    {activeChannel ? (
                        <Link href={buildHref({ topic: activeTopic })} className={news.chipLarge}>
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
                    <p className={news.empty}>Відэа пакуль няма. Зазірніце крыху пазней.</p>
                )}

                {totalPages > 1 ? (
                    <nav aria-label="Старонкі відэа" className={news.pagination}>
                        {page > 1 ? (
                            <Link href={buildHref({ topic: activeTopic, channel, page: page - 1 })} rel="prev">
                                ← Навейшыя
                            </Link>
                        ) : null}
                        {pages.map((p) => (
                            <Link
                                key={p}
                                href={buildHref({ topic: activeTopic, channel, page: p })}
                                aria-current={p === page ? 'page' : undefined}
                            >
                                {p}
                            </Link>
                        ))}
                        {page < totalPages ? (
                            <Link href={buildHref({ topic: activeTopic, channel, page: page + 1 })} rel="next">
                                Старэйшыя →
                            </Link>
                        ) : null}
                    </nav>
                ) : null}
            </section>

            {channels.length ? (
                <section className={style.section} aria-labelledby="media-channels">
                    <h2 id="media-channels" className={style.heading}>
                        Нашы каналы
                    </h2>
                    <ul className={style.channels}>
                        {channels.map((item) => (
                            <li key={item._id} className={style.channel}>
                                {item.avatar ? (
                                    <img className={style.avatar} src={item.avatar} alt="" loading="lazy" />
                                ) : (
                                    <span className={style.avatar} aria-hidden="true" />
                                )}
                                <span className={style.channelText}>
                                    <b>{item.title}</b>
                                    <small>
                                        {platformLabel(item.platform)} · {getMediaTopicLabel(item.topic)}
                                    </small>
                                    <span className={style.channelLinks}>
                                        {item.platform === 'youtube' ? (
                                            <Link href={buildHref({ channel: item._id })}>Відэа</Link>
                                        ) : null}
                                        <a href={item.url} target="_blank" rel="noopener noreferrer">
                                            Адкрыць на {platformLabel(item.platform)} ↗
                                        </a>
                                    </span>
                                </span>
                            </li>
                        ))}
                    </ul>
                </section>
            ) : null}

            <p className={style.note}>
                Відэа і трансляцыі вядуць удзельнікі супольнасці і выказваюць асабістую думку. Хочаце, каб ваш канал
                быў тут? Напішыце нам праз <Link href="/contacts">кантакты</Link>.
            </p>
        </div>
    );
};

export default MediaPage;
