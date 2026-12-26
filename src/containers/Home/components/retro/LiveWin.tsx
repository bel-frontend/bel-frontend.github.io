'use client';
import React from 'react';

import { useTranslation } from '@/modules/i18next';
import { useLiveStreams } from '@/modules/media/live';
import { MediaLive } from '@/modules/media/api';
import { Win, retro as r } from '@/components/Retro';

import style from './media.module.scss';

const playerSrc = (stream: MediaLive) =>
    stream.platform === 'twitch'
        ? `https://player.twitch.tv/?channel=${stream.login}&parent=${window.location.hostname}&autoplay=true`
        : `https://www.youtube-nocookie.com/embed/${stream.videoId}?autoplay=1`;

/**
 * «У эфіры»: хто з нашых стрымераў зараз вядзе трансляцыю (Twitch / YouTube).
 * Акна няма, калі ніхто не стрыміць. Плэер загружаецца толькі пасля кліку (прыватнасць, хуткасць).
 */
export const LiveWin = () => {
    const { t } = useTranslation();
    const streams = useLiveStreams();
    const [playing, setPlaying] = React.useState<string | null>(null);

    if (!streams.length) {
        return null;
    }
    const [main, ...rest] = streams;
    const platformLabel = (stream: MediaLive) => (stream.platform === 'twitch' ? 'Twitch' : 'YouTube');

    return (
        <Win
            id="live"
            icon="video"
            title={
                <>
                    <span className={style.dot} aria-hidden="true" /> {t('retro.media_live_title')}
                </>
            }
            className={style.live}
            collapsible
            status={[t('retro.media_live_count', { count: streams.length })]}
        >
            <div className={style.player}>
                {playing === main.channelId ? (
                    <iframe
                        src={playerSrc(main)}
                        title={main.title}
                        allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
                        allowFullScreen
                    />
                ) : (
                    <button
                        type="button"
                        className={style.cover}
                        onClick={() => setPlaying(main.channelId)}
                        aria-label={t('retro.media_watch', { name: main.channelTitle })}
                    >
                        {main.thumbnail ? <img src={main.thumbnail} alt="" loading="lazy" /> : null}
                        <span className={style.badge}>LIVE</span>
                        {main.viewers ? (
                            <span className={style.viewers}>{t('retro.media_viewers', { count: main.viewers })}</span>
                        ) : null}
                        <span className={style.play} aria-hidden="true">
                            ▶
                        </span>
                    </button>
                )}
            </div>
            <div className={style.liveInfo}>
                {main.avatar ? <img className={style.avatar} src={main.avatar} alt="" loading="lazy" /> : null}
                <div>
                    <b>{main.channelTitle}</b>
                    <p>{main.title}</p>
                    <small>
                        {[main.game, platformLabel(main)].filter(Boolean).join(' · ')} ·{' '}
                        <a href={main.url} target="_blank" rel="noopener noreferrer">
                            {t('retro.media_open_on', { platform: platformLabel(main) })}
                        </a>
                    </small>
                </div>
            </div>
            {rest.length ? (
                <ul className={style.liveList}>
                    {rest.map((stream) => (
                        <li key={stream.channelId}>
                            <a href={stream.url} target="_blank" rel="noopener noreferrer">
                                <span className={style.dot} aria-hidden="true" />
                                <b>{stream.channelTitle}</b>
                                <span>{stream.title}</span>
                                {stream.viewers ? <small>{t('retro.media_viewers', { count: stream.viewers })}</small> : null}
                            </a>
                        </li>
                    ))}
                </ul>
            ) : null}
            <p className={`${r.note} ${style.disclaimer}`}>{t('retro.media_disclaimer')}</p>
        </Win>
    );
};
