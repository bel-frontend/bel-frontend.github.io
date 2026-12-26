/** Логіка «Сапёра» без React: дошка, міны, адкрыццё клетак, праверка перамогі */

export interface Level {
    id: 'beginner' | 'amateur' | 'pro';
    width: number;
    height: number;
    mines: number;
}

export const LEVELS: Level[] = [
    { id: 'beginner', width: 9, height: 9, mines: 10 },
    { id: 'amateur', width: 16, height: 16, mines: 40 },
    { id: 'pro', width: 30, height: 16, mines: 99 },
];

export interface Cell {
    mine: boolean;
    open: boolean;
    flag: boolean;
    /** колькі мін побач */
    around: number;
    /** міна, на якой падарваліся */
    boom?: boolean;
}

export type Status = 'ready' | 'playing' | 'won' | 'lost';

export const emptyBoard = (level: Level): Cell[] =>
    Array.from({ length: level.width * level.height }, () => ({
        mine: false,
        open: false,
        flag: false,
        around: 0,
    }));

export const neighbours = (level: Level, index: number) => {
    const x = index % level.width;
    const y = Math.floor(index / level.width);
    const result: number[] = [];
    for (let dy = -1; dy <= 1; dy += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
            const nx = x + dx;
            const ny = y + dy;
            if (
                (dx || dy) &&
                nx >= 0 &&
                ny >= 0 &&
                nx < level.width &&
                ny < level.height
            ) {
                result.push(ny * level.width + nx);
            }
        }
    }
    return result;
};

/** Міны раскладваюцца пасля першага ходу: першая клетка і яе суседзі заўсёды бяспечныя */
export const placeMines = (
    level: Level,
    safeIndex: number,
    random: () => number = Math.random,
): Cell[] => {
    const board = emptyBoard(level);
    const safe = new Set([safeIndex, ...neighbours(level, safeIndex)]);
    // на маленькай дошцы суседзяў можа не хапіць — тады бяспечная толькі сама клетка
    const forbidden =
        board.length - safe.size >= level.mines ? safe : new Set([safeIndex]);
    const candidates = board
        .map((_, index) => index)
        .filter((index) => !forbidden.has(index));
    for (let i = candidates.length - 1; i > 0; i -= 1) {
        const j = Math.floor(random() * (i + 1));
        [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
    }
    candidates.slice(0, level.mines).forEach((index) => {
        board[index].mine = true;
    });
    board.forEach((cell, index) => {
        cell.around = neighbours(level, index).filter(
            (n) => board[n].mine,
        ).length;
    });
    return board;
};

/** Адкрыць клетку; пустыя клеткі адкрываюць суседзяў (абыход у шырыню) */
export const reveal = (
    level: Level,
    board: Cell[],
    index: number,
): { board: Cell[]; exploded: boolean } => {
    const next = board.map((cell) => ({ ...cell }));
    const start = next[index];
    if (start.open || start.flag) {
        return { board, exploded: false };
    }
    if (start.mine) {
        start.open = true;
        start.boom = true;
        return { board: next, exploded: true };
    }
    const queue = [index];
    while (queue.length) {
        const current = queue.shift() as number;
        const cell = next[current];
        if (cell.open || cell.flag) {
            continue;
        }
        cell.open = true;
        if (cell.around === 0) {
            neighbours(level, current).forEach((n) => {
                if (!next[n].open && !next[n].mine) {
                    queue.push(n);
                }
            });
        }
    }
    return { board: next, exploded: false };
};

/** Клік па адкрытай лічбе: калі сцяжкоў побач столькі ж, адкрываем астатніх суседзяў */
export const chord = (
    level: Level,
    board: Cell[],
    index: number,
): { board: Cell[]; exploded: boolean } => {
    const cell = board[index];
    if (!cell.open || cell.around === 0) {
        return { board, exploded: false };
    }
    const around = neighbours(level, index);
    if (around.filter((n) => board[n].flag).length !== cell.around) {
        return { board, exploded: false };
    }
    let result = { board, exploded: false };
    around.forEach((n) => {
        if (!result.board[n].open && !result.board[n].flag) {
            const step = reveal(level, result.board, n);
            result = {
                board: step.board,
                exploded: result.exploded || step.exploded,
            };
        }
    });
    return result;
};

export const isWon = (board: Cell[]) =>
    board.every((cell) => cell.mine || cell.open);

/** Пасля паразы паказаць усе міны і памылковыя сцяжкі */
export const revealAll = (board: Cell[]) =>
    board.map((cell) => (cell.mine ? { ...cell, open: true } : cell));

/** Пасля перамогі ўсе міны пазначаюцца сцяжкамі */
export const flagAll = (board: Cell[]) =>
    board.map((cell) => (cell.mine ? { ...cell, flag: true } : cell));
