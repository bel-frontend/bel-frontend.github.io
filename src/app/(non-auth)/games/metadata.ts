import type { Metadata } from 'next';

import { GameSection, gameSectionHref } from '@/modules/games/sections';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://bel-geek.com';

/** Агульныя метаданыя старонак раздзелаў «Гульняў» */
export const sectionMetadata = (section: GameSection): Metadata => {
    const title = `${section.title} | Bel-Geek`;
    const url = gameSectionHref(section);
    return {
        metadataBase: new URL(SITE_URL),
        title,
        description: section.lead,
        alternates: { canonical: url },
        openGraph: { title, type: 'website', url },
    };
};
