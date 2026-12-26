import type { ComponentType } from 'react';

import type { GameSectionKind } from '@/modules/games/sections';

import { CatalogSection } from './CatalogSection';
import { FeedSection } from './FeedSection';
import type { SectionProps } from './types';

/**
 * Як малюецца кожны тып раздзела. Новы тып = новы кампанент + радок тут;
 * старонка і табы пры гэтым не змяняюцца.
 */
export const SECTION_RENDERERS: Record<
    GameSectionKind,
    ComponentType<SectionProps>
> = {
    feed: FeedSection as unknown as ComponentType<SectionProps>,
    catalog: CatalogSection as unknown as ComponentType<SectionProps>,
};

export type { SectionProps };
