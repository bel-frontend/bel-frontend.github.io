import {
    KING,
    PileSpec,
    SUITS,
    SolitaireRules,
    Suit,
    TableState,
    faceUp,
    fitsTableau,
    flipTops,
    isRun,
    makeDeck,
    sameSuit,
    shuffle,
} from '../cards';

const DONE: PileSpec[] = Array.from({ length: 8 }, (_, i) => ({
    id: `d${i}`,
    kind: 'foundation',
}));
const TABLEAU: PileSpec[] = Array.from({ length: 10 }, (_, i) => ({
    id: `t${i}`,
    kind: 'tableau',
}));
const TABLEAU_IDS = TABLEAU.map((spec) => spec.id);

export type SpiderSuits = 1 | 2 | 4;

/** Сабраная масць ад караля да туза зверху слупка — прыбіраем у «дом» */
const collectRuns = (state: TableState): TableState => {
    let next = state;
    TABLEAU_IDS.forEach((id) => {
        const pile = next.piles[id];
        if (pile.length < KING) {
            return;
        }
        const start = pile.length - KING;
        if (pile[start].rank !== KING || !isRun(pile, start, sameSuit)) {
            return;
        }
        const slot = DONE.find((spec) => !next.piles[spec.id].length);
        if (slot) {
            next = {
                ...next,
                piles: {
                    ...next.piles,
                    [id]: pile.slice(0, start),
                    [slot.id]: pile.slice(start),
                },
            };
        }
    });
    return next;
};

/** Павук: 104 карты, 10 слупкоў. Збіраем масці ад караля да туза; 1, 2 або 4 масці */
export const createSpider = (suits: SpiderSuits): SolitaireRules => {
    const deckSuits: Suit[] =
        suits === 1 ? ['spades'] : suits === 2 ? ['spades', 'hearts'] : SUITS;

    return {
        columns: 10,
        topRow: [{ id: 'stock', kind: 'stock' }, null, ...DONE],
        tableau: TABLEAU,

        deal: (random) => {
            const deck = shuffle(
                makeDeck(deckSuits, 8 / deckSuits.length),
                random,
            );
            const piles: TableState['piles'] = {};
            DONE.forEach(({ id }) => {
                piles[id] = [];
            });
            let next = 0;
            TABLEAU.forEach(({ id }, i) => {
                const count = i < 4 ? 6 : 5;
                piles[id] = deck
                    .slice(next, next + count)
                    .map((card, j) => (j === count - 1 ? faceUp(card) : card));
                next += count;
            });
            piles.stock = deck.slice(next);
            return { piles, moves: 0 };
        },

        canPick: (state, pile, index) =>
            pile.startsWith('t') && isRun(state.piles[pile], index, sameSuit),

        canDrop: (state, from, index, to) =>
            from !== to &&
            to.startsWith('t') &&
            fitsTableau(
                state.piles[to],
                state.piles[from][index],
                () => true,
                () => true,
            ),

        settle: (state) =>
            flipTops(collectRuns(flipTops(state, TABLEAU_IDS)), TABLEAU_IDS),

        // раздача: па адной адкрытай карце ў кожны слупок, калі пустых слупкоў няма
        clickStock: (state) => {
            const { stock } = state.piles;
            if (!stock.length) {
                return null;
            }
            if (TABLEAU_IDS.some((id) => !state.piles[id].length)) {
                return { error: 'retro.cards_spider_empty' };
            }
            const piles: TableState['piles'] = {
                ...state.piles,
                stock: stock.slice(0, -TABLEAU_IDS.length),
            };
            TABLEAU_IDS.forEach((id, i) => {
                piles[id] = [
                    ...state.piles[id],
                    faceUp(stock[stock.length - 1 - i]),
                ];
            });
            return { state: { piles, moves: state.moves + 1 } };
        },

        isWon: (state) =>
            DONE.every(({ id }) => state.piles[id].length === KING),
    };
};
