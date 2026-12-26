/**
 * Агульны модуль карткавых пасьянсаў: калода, стол, хады.
 * Правілы канкрэтнай гульні (Касынка, Павук, FreeCell) — асобныя аб'екты SolitaireRules у ./rules.
 * Новы пасьянс = новы файл правілаў; стол, перацягванне, адмена і таймер агульныя (SolitaireGame).
 */

export type Suit = 'spades' | 'hearts' | 'diamonds' | 'clubs';
export const SUITS: Suit[] = ['spades', 'hearts', 'diamonds', 'clubs'];
export const SUIT_SYMBOL: Record<Suit, string> = {
    spades: '♠',
    hearts: '♥',
    diamonds: '♦',
    clubs: '♣',
};
export const KING = 13;

export interface Card {
    id: string;
    suit: Suit;
    /** 1 — туз, 11 — валет, 12 — дама, 13 — кароль */
    rank: number;
    faceUp: boolean;
}

export const isRed = (suit: Suit) => suit === 'hearts' || suit === 'diamonds';

/** Калода: па адной карце кожнага рангу кожнай масці, `copies` разоў (Павуку трэба 104 карты) */
export const makeDeck = (suits: Suit[] = SUITS, copies = 1): Card[] =>
    Array.from({ length: copies }, (_, copy) =>
        suits.flatMap((suit) =>
            Array.from({ length: KING }, (__, i) => ({
                id: `${suit}-${i + 1}-${copy}`,
                suit,
                rank: i + 1,
                faceUp: false,
            })),
        ),
    ).flat();

export const shuffle = <T>(
    items: T[],
    random: () => number = Math.random,
): T[] => {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i -= 1) {
        const j = Math.floor(random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
};

export type PileKind = 'stock' | 'waste' | 'foundation' | 'tableau' | 'cell';

export interface PileSpec {
    id: string;
    kind: PileKind;
}

export type Piles = Record<string, Card[]>;

export interface TableState {
    piles: Piles;
    moves: number;
}

export const top = (pile: Card[]) => pile[pile.length - 1];

export const faceUp = (card: Card): Card =>
    card.faceUp ? card : { ...card, faceUp: true };

/** Перанесці карты з `index` да верху стоса `from` на стос `to` */
export const moveCards = (
    state: TableState,
    from: string,
    index: number,
    to: string,
): TableState => {
    const moving = state.piles[from].slice(index);
    return {
        moves: state.moves + 1,
        piles: {
            ...state.piles,
            [from]: state.piles[from].slice(0, index),
            [to]: [...state.piles[to], ...moving],
        },
    };
};

/** Адкрыць верхнія карты ў слупках (у Касынцы і Павуку) */
export const flipTops = (state: TableState, ids: string[]): TableState => {
    let piles = state.piles;
    ids.forEach((id) => {
        const pile = piles[id];
        const last = top(pile);
        if (last && !last.faceUp) {
            piles = { ...piles, [id]: [...pile.slice(0, -1), faceUp(last)] };
        }
    });
    return piles === state.piles ? state : { ...state, piles };
};

/** Паслядоўнасць ад index да верху: адкрытыя карты, ранг па чарзе змяншаецца, а `pair` правярае суседзяў */
export const isRun = (
    pile: Card[],
    index: number,
    pair: (lower: Card, upper: Card) => boolean,
) => {
    for (let i = index; i < pile.length; i += 1) {
        if (!pile[i].faceUp) {
            return false;
        }
        if (
            i > index &&
            !(
                pile[i - 1].rank === pile[i].rank + 1 &&
                pair(pile[i - 1], pile[i])
            )
        ) {
            return false;
        }
    }
    return index < pile.length;
};

export const alternateColors = (lower: Card, upper: Card) =>
    isRed(lower.suit) !== isRed(upper.suit);
export const sameSuit = (lower: Card, upper: Card) => lower.suit === upper.suit;

/** Ці можна пакласці карту ў дом: туз на пусты, далей той жа масці на адзін вышэй */
export const fitsFoundation = (pile: Card[], card: Card) => {
    const last = top(pile);
    return last
        ? last.suit === card.suit && card.rank === last.rank + 1
        : card.rank === 1;
};

/** Ці можна пакласці на слупок: на адзін ніжэй (і правіла колеру/масці), на пусты — па правілах гульні */
export const fitsTableau = (
    pile: Card[],
    card: Card,
    pair: (lower: Card, upper: Card) => boolean,
    emptyAccepts: (card: Card) => boolean,
) => {
    const last = top(pile);
    return last
        ? last.faceUp && last.rank === card.rank + 1 && pair(last, card)
        : emptyAccepts(card);
};

export type StockResult = { state: TableState } | { error: string };

export interface SolitaireRules {
    /** Колькі слупкоў у сетцы стала */
    columns: number;
    /** Верхні рад: калода, скід, дом, вольныя ячэйкі. null — пустая клетка сеткі */
    topRow: (PileSpec | null)[];
    tableau: PileSpec[];
    deal: (random?: () => number) => TableState;
    canPick: (state: TableState, pile: string, index: number) => boolean;
    canDrop: (
        state: TableState,
        from: string,
        index: number,
        to: string,
    ) => boolean;
    /** Пасля кожнага ходу: адкрыць карты, прыбраць сабраныя масці і пад. */
    settle: (state: TableState) => TableState;
    /** Клік па калодзе */
    clickStock?: (state: TableState) => StockResult | null;
    isWon: (state: TableState) => boolean;
    /** Куды адправіць карту двайным клікам (звычайна ў дом) */
    autoTarget?: (
        state: TableState,
        pile: string,
        index: number,
    ) => string | null;
    /** Ці можна дакласці астатняе аўтаматычна */
    canAutoFinish?: (state: TableState) => boolean;
    /** Колькі карт паказваць адкрытымі ў скідзе (Касынка «па тры») */
    wasteFan?: number;
}

export const pileIds = (specs: (PileSpec | null)[], kind: PileKind) =>
    specs
        .filter((spec): spec is PileSpec => Boolean(spec && spec.kind === kind))
        .map((spec) => spec.id);

/** Агульная ўмова для аўтазавяршэння: усе карты адкрытыя, кожны слупок упарадкаваны па змяншэнні */
export const allSorted = (state: TableState, tableau: string[]) =>
    tableau.every((id) =>
        state.piles[id].every(
            (card, i, pile) =>
                card.faceUp && (i === 0 || pile[i - 1].rank > card.rank),
        ),
    );

/** Першая магчымая аўтаматычная перакладка ў дом (для «Дакласці») */
export const nextAutoMove = (rules: SolitaireRules, state: TableState) => {
    const sources = [...rules.topRow, ...rules.tableau].filter(
        (spec): spec is PileSpec =>
            Boolean(
                spec && spec.kind !== 'foundation' && spec.kind !== 'stock',
            ),
    );
    for (const spec of sources) {
        const pile = state.piles[spec.id];
        if (!pile.length) {
            continue;
        }
        const target = rules.autoTarget?.(state, spec.id, pile.length - 1);
        if (target && pileKind(rules, target) === 'foundation') {
            return { from: spec.id, index: pile.length - 1, to: target };
        }
    }
    return null;
};

export const pileKind = (rules: SolitaireRules, id: string) =>
    [...rules.topRow, ...rules.tableau].find((spec) => spec?.id === id)?.kind;
