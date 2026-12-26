import { GameSection } from '@/modules/games/sections';
import news from '@/containers/News/style.module.scss';

import { SectionTabs } from './components/SectionTabs';
import { SECTION_RENDERERS } from './sections';
import style from './style.module.scss';

/** Старонка раздзела «Гульні»: загаловак, табы і змесціва таба паводле яго тыпу */
export const GamesPage = ({
    section,
    tag,
}: {
    section: GameSection;
    tag?: string;
}) => {
    const Renderer = SECTION_RENDERERS[section.kind];

    return (
        <div className={`${news.page} ${style.page}`}>
            <header className={news.pageHeader}>
                <p className={news.eyebrow}>Гульні · Bel-Geek</p>
                <h1 className={news.pageTitle}>{section.title}</h1>
                <p className={news.lead}>{section.lead}</p>
            </header>
            <SectionTabs active={section} />
            <Renderer section={section} tag={tag} />
        </div>
    );
};
