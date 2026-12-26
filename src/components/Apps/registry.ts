import type { ComponentType } from 'react';
import dynamic from 'next/dynamic';

import type { AppId } from '@/modules/apps';

/** Код праграмы загружаецца, толькі калі яе адкрылі (у агульны бандл старонкі не трапляе) */
export const APP_COMPONENTS: Record<AppId, ComponentType> = {
    saper: dynamic(
        () => import('./Minesweeper').then((mod) => mod.Minesweeper),
        { ssr: false },
    ),
    klondike: dynamic(
        () => import('./Cards/games').then((mod) => mod.Klondike),
        { ssr: false },
    ),
    spider: dynamic(() => import('./Cards/games').then((mod) => mod.Spider), {
        ssr: false,
    }),
    freecell: dynamic(
        () => import('./Cards/games').then((mod) => mod.FreeCell),
        { ssr: false },
    ),
};
