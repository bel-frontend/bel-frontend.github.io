'use client';
import React from 'react';

import { Game, hostOf } from '@/modules/games/api';

import style from '../style.module.scss';

/** Гульня ў iframe: загружаецца толькі па кліку «Гуляць», ёсць поўнаэкранны рэжым */
export const GamePlayer = ({ game }: { game: Game }) => {
    const [started, setStarted] = React.useState(false);
    const frameRef = React.useRef<HTMLDivElement>(null);

    const fullscreen = () => {
        frameRef.current?.requestFullscreen?.().catch(() => undefined);
    };

    return (
        <div className={style.playerWrap}>
            <div ref={frameRef} className={style.player}>
                {started ? (
                    <iframe
                        src={game.url}
                        title={game.title}
                        allow="fullscreen; gamepad; autoplay"
                        allowFullScreen
                        sandbox="allow-scripts allow-same-origin allow-pointer-lock allow-popups"
                        referrerPolicy="no-referrer"
                    />
                ) : (
                    <button
                        type="button"
                        className={style.start}
                        onClick={() => setStarted(true)}
                    >
                        {game.cover ? <img src={game.cover} alt="" /> : null}
                        <span className={style.startLabel}>▶ Гуляць</span>
                    </button>
                )}
            </div>
            <div className={style.playerBar}>
                <span>Гульня загружаецца з {hostOf(game.url)}</span>
                <span className={style.playerActions}>
                    {started ? (
                        <button type="button" onClick={fullscreen}>
                            ⛶ На ўвесь экран
                        </button>
                    ) : null}
                    <a
                        href={game.url}
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        Адкрыць асобна ↗
                    </a>
                </span>
            </div>
        </div>
    );
};
