import type { ComponentType } from 'react';

import type { BuiltinCardId } from '@/modules/games/sections';

import { SaperCard } from './SaperCard';

/** Убудаваныя праграмы сайта, якія раздзел можа паказаць першымі (поле `builtins` у рэестры) */
export const BUILTIN_CARDS: Record<BuiltinCardId, ComponentType> = {
    saper: SaperCard,
};
