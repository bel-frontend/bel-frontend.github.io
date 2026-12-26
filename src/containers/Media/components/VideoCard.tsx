'use client';
import React from 'react';
import moment from 'moment';

import { MediaVideo, getMediaTopicLabel, videoPlayerSrc } from '@/modules/media/api';

import style from '../style.module.scss';

/** Картка відэа: вокладка, а плэер YouTube (nocookie) загружаецца толькі пасля кліку */
export const VideoCard = ({ video }: { video: MediaVideo }) => {
    const [playing, setPlaying] = React.useState(false);

    return (
        <article className={style.card}>
            <div className={style.player}>
                {playing ? (
                    <iframe
                        src={videoPlayerSrc(video.videoId)}
                        title={video.title}
                        allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
                        allowFullScreen
                    />
                ) : (
                    <button
                        type="button"
                        className={style.cover}
                        onClick={() => setPlaying(true)}
                        aria-label={`Глядзець: ${video.title}`}
                    >
                        <img src={video.thumbnail} alt="" loading="lazy" />
                        {video.pinned ? <span className={style.pin}>📌</span> : null}
                        <span className={style.play} aria-hidden="true">
                            ▶
                        </span>
                    </button>
                )}
            </div>
            <div className={style.cardBody}>
                <a className={style.title} href={video.url} target="_blank" rel="noopener noreferrer">
                    {video.title}
                </a>
                <small>
                    {video.channelTitle} · {getMediaTopicLabel(video.topic)} ·{' '}
                    {moment(video.publishedAt).format('DD.MM.YYYY')}
                </small>
            </div>
        </article>
    );
};
