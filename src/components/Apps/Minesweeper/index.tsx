'use client';
import React from 'react';

import { useTranslation } from '@/modules/i18next';
import { PixelIcon, retro as r } from '@/components/Retro';

import {
    Cell,
    LEVELS,
    Level,
    Status,
    chord,
    emptyBoard,
    flagAll,
    isWon,
    placeMines,
    reveal,
    revealAll,
} from './game';
import style from './style.module.scss';

const LEVEL_KEY = 'saper-level';
const BEST_KEY = 'saper-best';
const LONG_PRESS_MS = 450;

const led = (value: number) =>
    String(Math.max(-99, Math.min(999, value))).padStart(3, '0');

const readBest = (): Record<string, number> => {
    try {
        return JSON.parse(localStorage.getItem(BEST_KEY) || '{}');
    } catch (error) {
        return {};
    }
};

/** Клеткі дошкі. Колеры лічбаў — класічныя, дошка заўсёды шэрая (і ў начной схеме) */
export const Minesweeper = () => {
    // падказка пра сцяжок: на сэнсарных экранах — доўгі дотык
    const [touch] = React.useState(
        () =>
            typeof window !== 'undefined' &&
            window.matchMedia('(pointer: coarse)').matches,
    );
    const { t } = useTranslation();
    const [level, setLevel] = React.useState<Level>(LEVELS[0]);
    const [board, setBoard] = React.useState<Cell[]>(() =>
        emptyBoard(LEVELS[0]),
    );
    const [status, setStatus] = React.useState<Status>('ready');
    const [startedAt, setStartedAt] = React.useState<number | null>(null);
    const [elapsed, setElapsed] = React.useState(0);
    const [flagMode, setFlagMode] = React.useState(false);
    const [pressing, setPressing] = React.useState(false);
    const [focus, setFocus] = React.useState(0);
    const [best, setBest] = React.useState<Record<string, number>>({});
    const gridRef = React.useRef<HTMLDivElement>(null);
    const longPress = React.useRef<{ timer: number; fired: boolean }>({
        timer: 0,
        fired: false,
    });

    const newGame = React.useCallback((next: Level) => {
        setLevel(next);
        setBoard(emptyBoard(next));
        setStatus('ready');
        setStartedAt(null);
        setElapsed(0);
        setFocus(0);
    }, []);

    // узровень і рэкорды з мінулага разу
    React.useEffect(() => {
        const saved = LEVELS.find(
            (item) => item.id === localStorage.getItem(LEVEL_KEY),
        );
        if (saved) {
            newGame(saved);
        }
        setBest(readBest());
    }, [newGame]);

    React.useEffect(() => {
        if (status !== 'playing' || !startedAt) {
            return undefined;
        }
        const timer = window.setInterval(
            () => setElapsed(Math.floor((Date.now() - startedAt) / 1000)),
            250,
        );
        return () => window.clearInterval(timer);
    }, [status, startedAt]);

    const chooseLevel = (next: Level) => {
        localStorage.setItem(LEVEL_KEY, next.id);
        newGame(next);
    };

    const finish = (next: Cell[], exploded: boolean, started: number) => {
        if (exploded) {
            setBoard(revealAll(next));
            setStatus('lost');
            return;
        }
        if (isWon(next)) {
            const seconds = Math.max(
                1,
                Math.round((Date.now() - started) / 1000),
            );
            setBoard(flagAll(next));
            setStatus('won');
            setElapsed(seconds);
            const records = readBest();
            if (!records[level.id] || seconds < records[level.id]) {
                records[level.id] = seconds;
                localStorage.setItem(BEST_KEY, JSON.stringify(records));
                setBest(records);
            }
            return;
        }
        setBoard(next);
    };

    const open = (index: number) => {
        if (status === 'won' || status === 'lost') {
            return;
        }
        let current = board;
        let started = startedAt ?? Date.now();
        if (status === 'ready') {
            current = placeMines(level, index);
            started = Date.now();
            setStartedAt(started);
            setStatus('playing');
        }
        const result = current[index].open
            ? chord(level, current, index)
            : reveal(level, current, index);
        finish(result.board, result.exploded, started);
    };

    const toggleFlag = (index: number) => {
        if (status === 'won' || status === 'lost' || board[index].open) {
            return;
        }
        setBoard(
            board.map((cell, i) =>
                i === index ? { ...cell, flag: !cell.flag } : cell,
            ),
        );
    };

    const moveFocus = (index: number) => {
        setFocus(index);
        gridRef.current
            ?.querySelectorAll<HTMLButtonElement>('button')
            [index]?.focus();
    };

    const onKeyDown = (event: React.KeyboardEvent, index: number) => {
        const x = index % level.width;
        const y = Math.floor(index / level.width);
        const moves: Record<string, number | null> = {
            ArrowLeft: x > 0 ? index - 1 : null,
            ArrowRight: x < level.width - 1 ? index + 1 : null,
            ArrowUp: y > 0 ? index - level.width : null,
            ArrowDown: y < level.height - 1 ? index + level.width : null,
        };
        if (event.key in moves) {
            event.preventDefault();
            const target = moves[event.key];
            if (target !== null) {
                moveFocus(target);
            }
        } else if (['f', 'F', 'ф', 'Ф'].includes(event.key)) {
            event.preventDefault();
            toggleFlag(index);
        }
    };

    const flags = board.filter((cell) => cell.flag).length;
    const face =
        status === 'won'
            ? '😎'
            : status === 'lost'
            ? '😵'
            : pressing
            ? '😮'
            : '🙂';
    const finished = status === 'won' || status === 'lost';

    const statusText =
        status === 'won'
            ? t('retro.saper_won', { count: elapsed })
            : status === 'lost'
            ? t('retro.saper_lost')
            : t(touch ? 'retro.saper_hint_touch' : 'retro.saper_hint');

    return (
        <div className={style.game} data-level={level.id}>
            <div
                className={style.menu}
                role="group"
                aria-label={t('retro.saper_level')}
            >
                {LEVELS.map((item) => (
                    <button
                        key={item.id}
                        type="button"
                        aria-pressed={item.id === level.id}
                        onClick={() => chooseLevel(item)}
                    >
                        {t(`retro.saper_${item.id}`)}
                    </button>
                ))}
                <button
                    type="button"
                    className={style.flagMode}
                    aria-pressed={flagMode}
                    onClick={() => setFlagMode((value) => !value)}
                >
                    <PixelIcon name="flag" /> {t('retro.saper_flags')}
                </button>
            </div>

            <div className={style.frame}>
                <div className={style.panel}>
                    <span
                        className={style.led}
                        aria-label={t('retro.saper_mines_left')}
                        role="status"
                    >
                        {led(level.mines - flags)}
                    </span>
                    <button
                        type="button"
                        className={style.face}
                        onClick={() => newGame(level)}
                        aria-label={t('retro.saper_new')}
                        title={t('retro.saper_new')}
                    >
                        {face}
                    </button>
                    <span
                        className={style.led}
                        aria-label={t('retro.saper_time')}
                    >
                        {led(elapsed)}
                    </span>
                </div>

                <div className={style.scroll}>
                    <div
                        ref={gridRef}
                        className={style.grid}
                        style={{
                            gridTemplateColumns: `repeat(${level.width}, var(--cell))`,
                        }}
                        role="grid"
                        aria-label={t('retro.saper_title')}
                        onContextMenu={(event) => event.preventDefault()}
                        onMouseDown={(event) =>
                            event.button === 0 && !finished && setPressing(true)
                        }
                        onMouseUp={() => setPressing(false)}
                        onMouseLeave={() => setPressing(false)}
                    >
                        {board.map((cell, index) => {
                            const wrongFlag =
                                finished && cell.flag && !cell.mine;
                            return (
                                <button
                                    key={index}
                                    type="button"
                                    tabIndex={index === focus ? 0 : -1}
                                    className={[
                                        style.cell,
                                        cell.open ? style.open : '',
                                        cell.boom ? style.boom : '',
                                        wrongFlag ? style.wrong : '',
                                        cell.open && cell.around
                                            ? style[`n${cell.around}`]
                                            : '',
                                    ].join(' ')}
                                    aria-label={t('retro.saper_cell', {
                                        x: (index % level.width) + 1,
                                        y: Math.floor(index / level.width) + 1,
                                    })}
                                    onFocus={() => setFocus(index)}
                                    onKeyDown={(event) =>
                                        onKeyDown(event, index)
                                    }
                                    onClick={() => {
                                        if (longPress.current.fired) {
                                            longPress.current.fired = false;
                                            return;
                                        }
                                        if (flagMode && !cell.open) {
                                            toggleFlag(index);
                                        } else {
                                            open(index);
                                        }
                                    }}
                                    onContextMenu={(event) => {
                                        event.preventDefault();
                                        toggleFlag(index);
                                    }}
                                    onPointerDown={(event) => {
                                        if (event.pointerType !== 'touch') {
                                            return;
                                        }
                                        longPress.current.fired = false;
                                        longPress.current.timer =
                                            window.setTimeout(() => {
                                                longPress.current.fired = true;
                                                toggleFlag(index);
                                            }, LONG_PRESS_MS);
                                    }}
                                    onPointerUp={() =>
                                        window.clearTimeout(
                                            longPress.current.timer,
                                        )
                                    }
                                    onPointerLeave={() =>
                                        window.clearTimeout(
                                            longPress.current.timer,
                                        )
                                    }
                                >
                                    {cell.open ? (
                                        cell.mine ? (
                                            <PixelIcon name="mine" />
                                        ) : cell.around ? (
                                            cell.around
                                        ) : null
                                    ) : cell.flag ? (
                                        <PixelIcon name="flag" />
                                    ) : null}
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>

            <div className={`${r.status} ${style.status}`}>
                <span aria-live="polite">{statusText}</span>
                <span title={t('retro.saper_best_title')}>
                    {t('retro.saper_best', { count: best[level.id] || '—' })}
                </span>
            </div>
        </div>
    );
};
