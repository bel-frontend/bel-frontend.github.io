'use client';
import { SolitaireGame, SolitaireVariant } from './SolitaireGame';
import { createFreeCell } from './rules/freecell';
import { createKlondike } from './rules/klondike';
import { createSpider } from './rules/spider';

const KLONDIKE: SolitaireVariant[] = [
    { id: 'draw1', labelKey: 'retro.cards_draw1', rules: createKlondike(1) },
    { id: 'draw3', labelKey: 'retro.cards_draw3', rules: createKlondike(3) },
];

const SPIDER: SolitaireVariant[] = [
    { id: 'suits1', labelKey: 'retro.cards_suits1', rules: createSpider(1) },
    { id: 'suits2', labelKey: 'retro.cards_suits2', rules: createSpider(2) },
    { id: 'suits4', labelKey: 'retro.cards_suits4', rules: createSpider(4) },
];

const FREECELL: SolitaireVariant[] = [
    {
        id: 'classic',
        labelKey: 'retro.freecell_title',
        rules: createFreeCell(),
    },
];

export const Klondike = () => (
    <SolitaireGame gameId="klondike" variants={KLONDIKE} cardMax={72} />
);
export const Spider = () => (
    <SolitaireGame gameId="spider" variants={SPIDER} cardMax={58} />
);
export const FreeCell = () => (
    <SolitaireGame gameId="freecell" variants={FREECELL} cardMax={66} />
);
