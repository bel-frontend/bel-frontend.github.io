import Link from 'next/link';

import {
    GAME_SECTIONS,
    GameSection,
    gameSectionHref,
} from '@/modules/games/sections';

import style from '../style.module.scss';

/** Табы раздзелаў — будуюцца з рэестра, без JS (звычайныя спасылкі) */
export const SectionTabs = ({ active }: { active: GameSection }) => (
    <nav aria-label="Раздзелы гульняў" className={style.tabs}>
        {GAME_SECTIONS.map((section) => (
            <Link
                key={section.id}
                href={gameSectionHref(section)}
                className={style.tab}
                aria-current={section.id === active.id ? 'page' : undefined}
            >
                {section.label}
            </Link>
        ))}
    </nav>
);
