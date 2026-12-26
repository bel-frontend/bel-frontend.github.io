import type { GameSection } from '@/modules/games/sections';

/** Агульны кантракт для ўсіх рэндэраў раздзелаў */
export interface SectionProps {
    section: GameSection;
    tag?: string;
}
