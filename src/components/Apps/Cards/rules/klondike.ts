import {
    KING,
    PileSpec,
    SolitaireRules,
    TableState,
    allSorted,
    alternateColors,
    faceUp,
    fitsFoundation,
    fitsTableau,
    flipTops,
    isRun,
    makeDeck,
    shuffle,
    top,
} from '../cards';

const FOUNDATIONS: PileSpec[] = [0, 1, 2, 3].map((i) => ({
    id: `f${i}`,
    kind: 'foundation',
}));
const TABLEAU: PileSpec[] = Array.from({ length: 7 }, (_, i) => ({
    id: `t${i}`,
    kind: 'tableau',
}));
const TABLEAU_IDS = TABLEAU.map((spec) => spec.id);

/** Касынка (Klondike): 7 слупкоў, дом па масцях, калода па адной або па тры карты */
export const createKlondike = (draw: 1 | 3): SolitaireRules => {
    const rules: SolitaireRules = {
        columns: 7,
        topRow: [
            { id: 'stock', kind: 'stock' },
            { id: 'waste', kind: 'waste' },
            null,
            ...FOUNDATIONS,
        ],
        tableau: TABLEAU,
        wasteFan: draw,

        deal: (random) => {
            const deck = shuffle(makeDeck(), random);
            const piles: TableState['piles'] = { waste: [] };
            FOUNDATIONS.forEach(({ id }) => {
                piles[id] = [];
            });
            let next = 0;
            TABLEAU.forEach(({ id }, i) => {
                const cards = deck.slice(next, next + i + 1);
                next += i + 1;
                piles[id] = cards.map((card, j) =>
                    j === i ? faceUp(card) : card,
                );
            });
            piles.stock = deck.slice(next);
            return { piles, moves: 0 };
        },

        canPick: (state, pile, index) => {
            const cards = state.piles[pile];
            if (pile === 'waste' || pile.startsWith('f')) {
                return index === cards.length - 1;
            }
            return pile.startsWith('t') && isRun(cards, index, alternateColors);
        },

        canDrop: (state, from, index, to) => {
            if (from === to) {
                return false;
            }
            const moving = state.piles[from].slice(index);
            if (to.startsWith('f')) {
                return (
                    moving.length === 1 &&
                    fitsFoundation(state.piles[to], moving[0])
                );
            }
            if (to.startsWith('t')) {
                return fitsTableau(
                    state.piles[to],
                    moving[0],
                    alternateColors,
                    (card) => card.rank === KING,
                );
            }
            return false;
        },

        settle: (state) => flipTops(state, TABLEAU_IDS),

        clickStock: (state) => {
            const { stock, waste } = state.piles;
            if (stock.length) {
                const taken = stock.slice(-draw).reverse().map(faceUp);
                return {
                    state: {
                        moves: state.moves + 1,
                        piles: {
                            ...state.piles,
                            stock: stock.slice(0, -taken.length),
                            waste: [...waste, ...taken],
                        },
                    },
                };
            }
            if (waste.length) {
                // калода скончылася — скід зноў становіцца калодай
                return {
                    state: {
                        moves: state.moves + 1,
                        piles: {
                            ...state.piles,
                            stock: [...waste]
                                .reverse()
                                .map((card) => ({ ...card, faceUp: false })),
                            waste: [],
                        },
                    },
                };
            }
            return null;
        },

        isWon: (state) =>
            FOUNDATIONS.every(({ id }) => state.piles[id].length === KING),

        autoTarget: (state, pile, index) => {
            const cards = state.piles[pile];
            if (index !== cards.length - 1 || pile.startsWith('f')) {
                return null;
            }
            return (
                FOUNDATIONS.find(({ id }) =>
                    fitsFoundation(state.piles[id], top(cards)),
                )?.id ?? null
            );
        },

        canAutoFinish: (state) =>
            !state.piles.stock.length &&
            !state.piles.waste.length &&
            allSorted(state, TABLEAU_IDS),
    };
    return rules;
};
