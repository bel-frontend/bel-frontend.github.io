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
    isRun,
    makeDeck,
    shuffle,
    top,
} from '../cards';

const CELLS: PileSpec[] = [0, 1, 2, 3].map((i) => ({
    id: `c${i}`,
    kind: 'cell',
}));
const FOUNDATIONS: PileSpec[] = [0, 1, 2, 3].map((i) => ({
    id: `f${i}`,
    kind: 'foundation',
}));
const TABLEAU: PileSpec[] = Array.from({ length: 8 }, (_, i) => ({
    id: `t${i}`,
    kind: 'tableau',
}));
const TABLEAU_IDS = TABLEAU.map((spec) => spec.id);

/** Колькі карт можна перанесці адным ходам: (вольныя ячэйкі + 1) × 2^(пустыя слупкі) */
const maxMovable = (state: TableState, to: string) => {
    const freeCells = CELLS.filter(({ id }) => !state.piles[id].length).length;
    const emptyColumns = TABLEAU_IDS.filter(
        (id) => id !== to && !state.piles[id].length,
    ).length;
    return (freeCells + 1) * 2 ** emptyColumns;
};

/** FreeCell: усе карты адкрытыя, 4 вольныя ячэйкі, 8 слупкоў. Амаль кожную раздачу можна раскласці */
export const createFreeCell = (): SolitaireRules => ({
    columns: 8,
    topRow: [...CELLS, ...FOUNDATIONS],
    tableau: TABLEAU,

    deal: (random) => {
        const deck = shuffle(makeDeck(), random).map(faceUp);
        const piles: TableState['piles'] = {};
        [...CELLS, ...FOUNDATIONS, ...TABLEAU].forEach(({ id }) => {
            piles[id] = [];
        });
        deck.forEach((card, i) =>
            piles[TABLEAU_IDS[i % TABLEAU_IDS.length]].push(card),
        );
        return { piles, moves: 0 };
    },

    canPick: (state, pile, index) => {
        const cards = state.piles[pile];
        if (pile.startsWith('c')) {
            return index === cards.length - 1;
        }
        return (
            pile.startsWith('t') &&
            isRun(cards, index, alternateColors) &&
            cards.length - index <= maxMovable(state, '')
        );
    },

    canDrop: (state, from, index, to) => {
        if (from === to) {
            return false;
        }
        const moving = state.piles[from].slice(index);
        if (to.startsWith('c')) {
            return moving.length === 1 && !state.piles[to].length;
        }
        if (to.startsWith('f')) {
            return (
                moving.length === 1 &&
                fitsFoundation(state.piles[to], moving[0])
            );
        }
        return (
            moving.length <= maxMovable(state, to) &&
            fitsTableau(state.piles[to], moving[0], alternateColors, () => true)
        );
    },

    settle: (state) => state,

    isWon: (state) =>
        FOUNDATIONS.every(({ id }) => state.piles[id].length === KING),

    // двайны клік: у дом, а калі нельга — у вольную ячэйку
    autoTarget: (state, pile, index) => {
        const cards = state.piles[pile];
        if (index !== cards.length - 1 || pile.startsWith('f')) {
            return null;
        }
        const home = FOUNDATIONS.find(({ id }) =>
            fitsFoundation(state.piles[id], top(cards)),
        );
        if (home) {
            return home.id;
        }
        return pile.startsWith('t')
            ? CELLS.find(({ id }) => !state.piles[id].length)?.id ?? null
            : null;
    },

    canAutoFinish: (state) => allSorted(state, TABLEAU_IDS),
});
