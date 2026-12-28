import {
    MEDIA_SECTIONS,
    MediaQuery,
    MediaSection,
    activeFilter,
    mediaSectionHref,
} from '@/modules/media/sections';
import { SectionTabs } from '@/components/SectionTabs';
import news from '@/containers/News/style.module.scss';

import { SECTION_RENDERERS } from './sections';
import style from './style.module.scss';

const TABS = MEDIA_SECTIONS.map(({ id, label }) => ({
    id,
    label,
    href: mediaSectionHref(id),
}));

/** Старонка «Відэа і стрымы»: загаловак, табы і змесціва таба */
const MediaPage = ({
    section,
    query,
}: {
    section: MediaSection;
    query: MediaQuery;
}) => {
    const Renderer = SECTION_RENDERERS[section.id];
    const filter = activeFilter(section, query);
    const page = Math.max(1, Number.parseInt(query.page ?? '1', 10) || 1);

    return (
        <div className={`${news.page} ${style.page}`}>
            <header className={news.pageHeader}>
                <p className={news.eyebrow}>{section.eyebrow}</p>
                <h1 className={news.pageTitle}>
                    {filter
                        ? `${section.filter.prefix}: ${filter.label}`
                        : section.title}
                </h1>
                <p className={news.lead}>{section.lead}</p>
            </header>
            <SectionTabs
                label="Раздзелы відэа"
                items={TABS}
                activeId={section.id}
            />
            <Renderer page={page} query={query} />
        </div>
    );
};

export default MediaPage;
