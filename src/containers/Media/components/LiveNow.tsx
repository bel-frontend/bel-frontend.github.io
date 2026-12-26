'use client';
import React from 'react';

import { useTranslation } from '@/modules/i18next';
import { useLiveStreams } from '@/modules/media/live';
import { livePlayerSrc, platformLabel } from '@/modules/media/api';

import style from '../style.module.scss';

/** «Зараз у эфіры» на /media: усе трансляцыі сеткай, плэер па кліку */
export const LiveNow = () => {
    const { t } = useTranslation();
    const streams = useLiveStreams();
    const [playing, setPlaying] = React.useState<string | null>(null);

    return (
        <section className={style.section} aria-labelledby="media-live">
            <h2 id="media-live" className={style.heading}>
                <span className={streams.length ? style.dot : style.dotOff} aria-hidden="true" />{' '}
                {t('retro.media_live_title')}
                {streams.length ? null : <span className={style.offline}>{t('retro.media_nobody_live')}</span>}
            </h2>
            {streams.length ? (
                <div className={style.liveGrid}>
                    {streams.map((stream) => (
                        <article key={stream.channelId} className={style.card}>
                            <div className={style.player}>
                                {playing === stream.channelId ? (
                                    <iframe
                                        src={livePlayerSrc(stream, window.location.hostname)}
                                        title={stream.title}
                                        allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
                                        allowFullScreen
                                    />
                                ) : (
                                    <button
                                        type="button"
                                        className={style.cover}
                                        onClick={() => setPlaying(stream.channelId)}
                                        aria-label={t('retro.media_watch', { name: stream.channelTitle })}
                                    >
                                        {stream.thumbnail ? <img src={stream.thumbnail} alt="" loading="lazy" /> : null}
                                        <span className={style.badge}>LIVE</span>
                                        {stream.viewers ? (
                                            <span className={style.viewers}>
                                                {t('retro.media_viewers', { count: stream.viewers })}
                                            </span>
                                        ) : null}
                                        <span className={style.play} aria-hidden="true">
                                            ▶
                                        </span>
                                    </button>
                                )}
                            </div>
                            <div className={style.liveInfo}>
                                {stream.avatar ? (
                                    <img className={style.avatarSm} src={stream.avatar} alt="" loading="lazy" referrerPolicy="no-referrer" />
                                ) : null}
                                <div className={style.cardBody}>
                                    <b>{stream.channelTitle}</b>
                                    <span>{stream.title}</span>
                                    <small>
                                        {[stream.game, platformLabel(stream.platform)].filter(Boolean).join(' · ')} ·{' '}
                                        <a href={stream.url} target="_blank" rel="noopener noreferrer">
                                            {t('retro.media_open_on', { platform: platformLabel(stream.platform) })}
                                        </a>
                                    </small>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            ) : null}
        </section>
    );
};
