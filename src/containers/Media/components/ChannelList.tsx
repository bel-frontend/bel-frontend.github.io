import Link from 'next/link';

import {
    MediaPublicChannel,
    getMediaTopicLabel,
    platformLabel,
} from '@/modules/media/api';

import { mediaHref } from '../href';
import style from '../style.module.scss';

interface ChannelListProps {
    channels: MediaPublicChannel[];
    activeChannelId?: string;
}

/** Кампактны спіс «Нашы каналы» для бакавой калонкі /media */
export const ChannelList = ({
    channels,
    activeChannelId,
}: ChannelListProps) => {
    if (!channels.length) return null;

    return (
        <section className={style.section} aria-labelledby="media-channels">
            <h2 id="media-channels" className={style.heading}>
                Нашы каналы
            </h2>
            <ul className={style.channels}>
                {channels.map((item) => {
                    const platform = platformLabel(item.platform);
                    // У YouTube-канала ёсць відэа на сайце, у Twitch — толькі эфіры
                    const ownVideos = item.platform === 'youtube';
                    const name = <b>{item.title}</b>;

                    return (
                        <li
                            key={item._id}
                            className={style.channel}
                            aria-current={
                                item._id === activeChannelId
                                    ? 'true'
                                    : undefined
                            }
                        >
                            {item.avatar ? (
                                <img
                                    className={style.avatar}
                                    src={item.avatar}
                                    alt=""
                                    loading="lazy"
                                    referrerPolicy="no-referrer"
                                />
                            ) : (
                                <span
                                    className={style.avatar}
                                    aria-hidden="true"
                                />
                            )}
                            <span className={style.channelText}>
                                {ownVideos ? (
                                    <Link
                                        href={mediaHref({ channel: item._id })}
                                        title="Відэа канала"
                                    >
                                        {name}
                                    </Link>
                                ) : (
                                    name
                                )}
                                <small>
                                    {platform} ·{' '}
                                    {getMediaTopicLabel(item.topic)}
                                </small>
                            </span>
                            <a
                                className={style.channelOut}
                                href={item.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`Адкрыць ${item.title} на ${platform}`}
                                title={`Адкрыць на ${platform}`}
                            >
                                ↗
                            </a>
                        </li>
                    );
                })}
            </ul>
        </section>
    );
};
