'use client';
import React from 'react';
import { createPortal } from 'react-dom';

import { useTranslation } from '@/modules/i18next';

import {
    Card,
    PileSpec,
    SUIT_SYMBOL,
    SolitaireRules,
    TableState,
    isRed,
    moveCards,
    nextAutoMove,
} from './cards';
import style from './style.module.scss';

export interface SolitaireVariant {
    id: string;
    labelKey: string;
    rules: SolitaireRules;
}

interface SolitaireGameProps {
    /** Ключ для localStorage (варыянт і рэкорды) */
    gameId: string;
    variants: SolitaireVariant[];
    /** Максімальная шырыня карты, px (у Павука 10 слупкоў — карты меншыя) */
    cardMax: number;
}

interface Selection {
    pile: string;
    index: number;
}

interface Drag extends Selection {
    x: number;
    y: number;
    offsetX: number;
    offsetY: number;
    /** Памер карты на стале: слой перацягвання ляжыць у body і не бачыць --card-w стала */
    cardW: number;
    cardH: number;
}

const HISTORY_LIMIT = 300;
const DRAG_THRESHOLD = 5;
const AUTO_STEP_MS = 90;
const BEST_KEY = 'cards-best';

/** Зрух карт у слупку ў далях вышыні карты: закрытыя — шчыльна, адкрытыя — шырэй; доўгія слупкі сціскаюцца */
const fanSteps = (cards: Card[]) => {
    const up = cards.length > 18 ? 0.16 : cards.length > 12 ? 0.21 : 0.28;
    let offset = 0;
    return cards.map((card) => {
        const current = offset;
        offset += card.faceUp ? up : 0.12;
        return current;
    });
};

const formatTime = (seconds: number) =>
    `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

const readBest = (): Record<string, number> => {
    try {
        return JSON.parse(localStorage.getItem(BEST_KEY) || '{}');
    } catch (error) {
        return {};
    }
};

export const CardFace = ({ card }: { card: Card }) => {
    const { t } = useTranslation();
    if (!card.faceUp) {
        return <span className={style.back} aria-hidden="true" />;
    }
    const rank = [1, 11, 12, 13].includes(card.rank)
        ? t(`retro.cards_short_${card.rank}`)
        : String(card.rank);
    return (
        <span
            className={`${style.face} ${isRed(card.suit) ? style.red : ''} ${
                card.rank > 10 ? style.court : ''
            }`}
            aria-hidden="true"
        >
            <span className={style.corner}>
                {rank}
                <small>{SUIT_SYMBOL[card.suit]}</small>
            </span>
            <span className={style.pip}>
                {card.rank > 10 ? rank : SUIT_SYMBOL[card.suit]}
            </span>
        </span>
    );
};

/** Агульны стол пасьянса: правілы гульні прыходзяць праз `variants[].rules` */
export const SolitaireGame = ({
    gameId,
    variants,
    cardMax,
}: SolitaireGameProps) => {
    const { t } = useTranslation();
    const variantKey = `cards-${gameId}-variant`;
    const [variant, setVariant] = React.useState(variants[0]);
    const rules = variant.rules;
    const [state, setState] = React.useState<TableState>(() =>
        rules.settle(rules.deal()),
    );
    const [history, setHistory] = React.useState<TableState[]>([]);
    const [selected, setSelected] = React.useState<Selection | null>(null);
    const [drag, setDrag] = React.useState<Drag | null>(null);
    const [message, setMessage] = React.useState<string | null>(null);
    const [startedAt, setStartedAt] = React.useState<number | null>(null);
    const [elapsed, setElapsed] = React.useState(0);
    const [won, setWon] = React.useState(false);
    const [best, setBest] = React.useState<Record<string, number>>({});
    const [touch] = React.useState(
        () =>
            typeof window !== 'undefined' &&
            window.matchMedia('(pointer: coarse)').matches,
    );
    const stateRef = React.useRef(state);
    const suppressClick = React.useRef(false);
    const autoTimer = React.useRef(0);
    stateRef.current = state;

    const bestKey = `${gameId}-${variant.id}`;

    const newDeal = React.useCallback((next: SolitaireVariant) => {
        window.clearTimeout(autoTimer.current);
        setVariant(next);
        setState(next.rules.settle(next.rules.deal()));
        setHistory([]);
        setSelected(null);
        setMessage(null);
        setStartedAt(null);
        setElapsed(0);
        setWon(false);
    }, []);

    // варыянт і рэкорды з мінулага разу
    React.useEffect(() => {
        const saved = variants.find(
            (item) => item.id === localStorage.getItem(variantKey),
        );
        if (saved && saved.id !== variants[0].id) {
            newDeal(saved);
        }
        setBest(readBest());
        return () => window.clearTimeout(autoTimer.current);
    }, [variants, variantKey, newDeal]);

    React.useEffect(() => {
        if (!startedAt || won) {
            return undefined;
        }
        const timer = window.setInterval(
            () => setElapsed(Math.floor((Date.now() - startedAt) / 1000)),
            500,
        );
        return () => window.clearInterval(timer);
    }, [startedAt, won]);

    const finishIfWon = (next: TableState, started: number) => {
        if (!rules.isWon(next)) {
            return;
        }
        const seconds = Math.max(1, Math.round((Date.now() - started) / 1000));
        setWon(true);
        setElapsed(seconds);
        const records = readBest();
        if (!records[bestKey] || seconds < records[bestKey]) {
            records[bestKey] = seconds;
            localStorage.setItem(BEST_KEY, JSON.stringify(records));
            setBest(records);
        }
    };

    const apply = (next: TableState) => {
        const started = startedAt ?? Date.now();
        if (!startedAt) {
            setStartedAt(started);
        }
        // папярэдні стан бярэм зараз: функцыя ў setHistory выканаецца пазней, калі stateRef ужо новы
        const previous = stateRef.current;
        setHistory((items) => [...items.slice(-HISTORY_LIMIT), previous]);
        stateRef.current = next;
        setState(next);
        setMessage(null);
        finishIfWon(next, started);
    };

    const tryMove = (from: string, index: number, to: string) => {
        const current = stateRef.current;
        if (won || !rules.canDrop(current, from, index, to)) {
            return false;
        }
        apply(rules.settle(moveCards(current, from, index, to)));
        return true;
    };

    const pileClick = (pile: string, index: number | null) => {
        if (won) {
            return;
        }
        if (selected) {
            if (
                selected.pile !== pile &&
                tryMove(selected.pile, selected.index, pile)
            ) {
                setSelected(null);
                return;
            }
            const reselect =
                index !== null &&
                !(selected.pile === pile && selected.index === index) &&
                rules.canPick(state, pile, index);
            setSelected(reselect ? { pile, index } : null);
            return;
        }
        if (index !== null && rules.canPick(state, pile, index)) {
            setSelected({ pile, index });
        }
    };

    const autoMove = (pile: string, index: number) => {
        const target = rules.autoTarget?.(state, pile, index);
        if (target && tryMove(pile, index, target)) {
            setSelected(null);
        }
    };

    const clickStock = () => {
        if (won || !rules.clickStock) {
            return;
        }
        setSelected(null);
        const result = rules.clickStock(state);
        if (!result) {
            return;
        }
        if ('error' in result) {
            setMessage(result.error);
            return;
        }
        apply(rules.settle(result.state));
    };

    const undo = () => {
        const previous = history[history.length - 1];
        if (!previous || won) {
            return;
        }
        window.clearTimeout(autoTimer.current);
        setHistory(history.slice(0, -1));
        stateRef.current = previous;
        setState(previous);
        setSelected(null);
        setMessage(null);
    };

    const autoFinish = () => {
        setSelected(null);
        const step = () => {
            const move = nextAutoMove(rules, stateRef.current);
            if (move && tryMove(move.from, move.index, move.to)) {
                autoTimer.current = window.setTimeout(step, AUTO_STEP_MS);
            }
        };
        step();
    };

    // перацягванне: пачынаецца толькі пасля зруху на некалькі пікселяў, інакш гэта клік
    const onPointerDown = (
        event: React.PointerEvent<HTMLElement>,
        pile: string,
        index: number,
    ) => {
        if (event.button !== 0 || won || !rules.canPick(state, pile, index)) {
            return;
        }
        const rect = event.currentTarget.getBoundingClientRect();
        const startX = event.clientX;
        const startY = event.clientY;
        let active = false;

        const onMove = (move: PointerEvent) => {
            if (
                !active &&
                Math.hypot(move.clientX - startX, move.clientY - startY) <
                    DRAG_THRESHOLD
            ) {
                return;
            }
            active = true;
            setDrag({
                pile,
                index,
                x: move.clientX,
                y: move.clientY,
                offsetX: startX - rect.left,
                offsetY: startY - rect.top,
                cardW: rect.width,
                cardH: rect.height,
            });
        };
        const onUp = (up: PointerEvent) => {
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
            window.removeEventListener('pointercancel', onUp);
            if (!active) {
                return;
            }
            suppressClick.current = true;
            window.setTimeout(() => {
                suppressClick.current = false;
            }, 0);
            setDrag(null);
            const target = document
                .elementFromPoint(up.clientX, up.clientY)
                ?.closest<HTMLElement>('[data-pile]');
            if (
                target?.dataset.pile &&
                tryMove(pile, index, target.dataset.pile)
            ) {
                setSelected(null);
            }
        };
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointercancel', onUp);
    };

    const cardLabel = (card: Card) =>
        card.faceUp
            ? t('retro.cards_card', {
                  rank: t(`retro.cards_rank_${card.rank}`, {
                      defaultValue: String(card.rank),
                  }),
                  suit: t(`retro.cards_suit_${card.suit}`),
              })
            : t('retro.cards_back');

    const renderCard = (
        pile: string,
        card: Card,
        index: number,
        position: React.CSSProperties,
    ) => {
        const pickable = card.faceUp && rules.canPick(state, pile, index);
        const isSelected = Boolean(
            selected && selected.pile === pile && index >= selected.index,
        );
        const dragging = Boolean(
            drag && drag.pile === pile && index >= drag.index,
        );
        const className = [
            style.card,
            isSelected ? style.selected : '',
            dragging ? style.dragging : '',
            pickable ? style.pickable : '',
        ]
            .filter(Boolean)
            .join(' ');

        if (!card.faceUp && !pickable) {
            return (
                <span key={card.id} className={className} style={position}>
                    <CardFace card={card} />
                </span>
            );
        }
        return (
            <button
                key={card.id}
                type="button"
                className={className}
                style={position}
                aria-label={cardLabel(card)}
                aria-pressed={isSelected}
                onPointerDown={(event) => onPointerDown(event, pile, index)}
                onClick={(event) => {
                    event.stopPropagation();
                    if (!suppressClick.current) {
                        pileClick(pile, index);
                    }
                }}
                onDoubleClick={() => autoMove(pile, index)}
            >
                <CardFace card={card} />
            </button>
        );
    };

    const emptySlot = (spec: PileSpec, label?: string) => (
        <button
            type="button"
            className={`${style.card} ${style.slot}`}
            aria-label={t('retro.cards_empty_pile')}
            onClick={(event) => {
                event.stopPropagation();
                if (spec.kind === 'stock') {
                    clickStock();
                } else {
                    pileClick(spec.id, null);
                }
            }}
        >
            {label}
        </button>
    );

    const renderPile = (spec: PileSpec) => {
        const cards = state.piles[spec.id] ?? [];

        if (spec.kind === 'stock') {
            const recycle =
                rules.wasteFan && (state.piles.waste?.length ?? 0) > 0;
            return (
                <div key={spec.id} className={style.pile} data-pile={spec.id}>
                    {cards.length ? (
                        <button
                            type="button"
                            className={style.card}
                            aria-label={t('retro.cards_stock', {
                                count: cards.length,
                            })}
                            onClick={clickStock}
                        >
                            <CardFace card={cards[cards.length - 1]} />
                            <span className={style.count}>{cards.length}</span>
                        </button>
                    ) : (
                        emptySlot(spec, recycle ? '↺' : undefined)
                    )}
                </div>
            );
        }

        if (spec.kind === 'tableau') {
            const steps = fanSteps(cards);
            const height = cards.length ? steps[steps.length - 1] + 1 : 1;
            return (
                <div
                    key={spec.id}
                    className={style.pile}
                    data-pile={spec.id}
                    style={{ height: `calc(var(--card-h) * ${height})` }}
                    onClick={() => pileClick(spec.id, null)}
                >
                    {cards.length
                        ? cards.map((card, index) =>
                              renderCard(spec.id, card, index, {
                                  top: `calc(var(--card-h) * ${steps[index]})`,
                              }),
                          )
                        : emptySlot(spec)}
                </div>
            );
        }

        if (spec.kind === 'waste') {
            // «па тры»: апошнія карты скіду ўеерам, браць можна толькі верхнюю
            const shown = cards.slice(-(rules.wasteFan ?? 1));
            const start = cards.length - shown.length;
            return (
                <div key={spec.id} className={style.pile} data-pile={spec.id}>
                    {shown.length
                        ? shown.map((card, i) =>
                              renderCard(spec.id, card, start + i, {
                                  left: `calc(var(--card-w) * ${i * 0.24})`,
                              }),
                          )
                        : emptySlot(spec)}
                </div>
            );
        }

        // дом і вольныя ячэйкі: бачна толькі верхняя карта
        const last = cards[cards.length - 1];
        return (
            <div
                key={spec.id}
                className={style.pile}
                data-pile={spec.id}
                onClick={() => pileClick(spec.id, null)}
            >
                {last
                    ? renderCard(spec.id, last, cards.length - 1, {})
                    : emptySlot(
                          spec,
                          spec.kind === 'foundation'
                              ? t('retro.cards_short_1')
                              : undefined,
                      )}
            </div>
        );
    };

    const dragCards = drag ? state.piles[drag.pile].slice(drag.index) : [];
    const dragSteps = fanSteps(dragCards);
    const canFinish = !won && Boolean(rules.canAutoFinish?.(state));

    const statusText = won
        ? t('retro.cards_won', {
              moves: state.moves,
              time: formatTime(elapsed),
          })
        : message
        ? t(message)
        : t(touch ? 'retro.cards_hint_touch' : 'retro.cards_hint');

    return (
        <div
            className={style.game}
            style={
                {
                    '--cols': rules.columns,
                    '--card-max': `${cardMax}px`,
                } as React.CSSProperties
            }
        >
            <div className={style.menu}>
                {variants.length > 1
                    ? variants.map((item) => (
                          <button
                              key={item.id}
                              type="button"
                              aria-pressed={item.id === variant.id}
                              onClick={() => {
                                  localStorage.setItem(variantKey, item.id);
                                  newDeal(item);
                              }}
                          >
                              {t(item.labelKey)}
                          </button>
                      ))
                    : null}
                <span className={style.actions}>
                    {canFinish ? (
                        <button type="button" onClick={autoFinish}>
                            {t('retro.cards_finish')}
                        </button>
                    ) : null}
                    <button
                        type="button"
                        onClick={undo}
                        disabled={!history.length || won}
                    >
                        ↶ {t('retro.cards_undo')}
                    </button>
                    <button type="button" onClick={() => newDeal(variant)}>
                        {t('retro.cards_new')}
                    </button>
                </span>
            </div>

            <div className={style.table}>
                <div className={style.row}>
                    {rules.topRow.map((spec, i) =>
                        spec ? renderPile(spec) : <span key={`gap-${i}`} />,
                    )}
                </div>
                <div className={`${style.row} ${style.tableau}`}>
                    {rules.tableau.map(renderPile)}
                </div>
            </div>

            <div className={style.status} role="status">
                <span>{t('retro.cards_moves', { count: state.moves })}</span>
                <span>⏱ {formatTime(elapsed)}</span>
                {best[bestKey] ? (
                    <span title={t('retro.cards_best_title')}>
                        ★ {formatTime(best[bestKey])}
                    </span>
                ) : null}
                <span className={style.hint}>{statusText}</span>
            </div>

            {/* у body, а не ў акне: у акна ёсць transform, і position: fixed адлічваўся б ад яго, а не ад экрана */}
            {drag
                ? createPortal(
                      <div
                          className={style.dragLayer}
                          style={
                              {
                                  left: drag.x - drag.offsetX,
                                  top: drag.y - drag.offsetY,
                                  '--card-w': `${drag.cardW}px`,
                                  '--card-h': `${drag.cardH}px`,
                              } as React.CSSProperties
                          }
                          aria-hidden="true"
                      >
                          {dragCards.map((card, i) => (
                              <span
                                  key={card.id}
                                  className={style.card}
                                  style={{
                                      top: `calc(var(--card-h) * ${dragSteps[i]})`,
                                  }}
                              >
                                  <CardFace card={card} />
                              </span>
                          ))}
                      </div>,
                      document.body,
                  )
                : null}
        </div>
    );
};
