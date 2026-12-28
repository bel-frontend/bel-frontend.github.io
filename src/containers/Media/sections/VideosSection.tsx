import Link from 'next/link';

import {
    MEDIA_TOPIC_LIST,
    fetchMediaChannels,
    fetchMediaVideosPage,
    isMediaTopic,
} from '@/modules/media/api';
import { PageNav } from '@/components/PageNav';
import { SuggestForm } from '@/containers/Suggest';
import news from '@/containers/News/style.module.scss';

import { ChannelList } from '../components/ChannelList';
import { LiveNow } from '../components/LiveNow';
import { VideoGrid } from '../components/VideoGrid';
import { mediaHref } from '../href';
import style from '../style.module.scss';
import type { MediaSectionProps } from './types';

const VIDEOS_PER_PAGE = 12;

/** Таб «Відэа і стрымы»: хто ў эфіры, відэа нашых каналаў з фільтрам па тэме, збоку — спіс каналаў */
export const VideosSection = async ({ page, query }: MediaSectionProps) => {
    const { topic } = query;
    const channel = /^[a-f0-9]{24}$/.test(query.channel ?? '')
        ? query.channel
        : undefined;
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

    return (
        <>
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
                        <VideoGrid videos={items} />
                    ) : (
                        <p className={news.empty}>
                            Відэа пакуль няма. Зазірніце крыху пазней.
                        </p>
                    )}

                    <PageNav
                        label="Старонкі відэа"
                        page={page}
                        totalPages={totalPages}
                        hrefFor={(target) =>
                            mediaHref({
                                topic: activeTopic,
                                channel,
                                page: target,
                            })
                        }
                    />
                </section>

                <aside className={style.aside}>
                    <ChannelList
                        channels={channels}
                        activeChannelId={activeChannel?._id}
                    />
                </aside>
            </div>

            <SuggestForm kind="video" />

            <p className={style.note}>
                Відэа і трансляцыі вядуць удзельнікі супольнасці і выказваюць
                асабістую думку. Хочаце, каб ваш канал быў тут? Напішыце нам
                праз <Link href="/contacts">кантакты</Link>.
            </p>
        </>
    );
};
