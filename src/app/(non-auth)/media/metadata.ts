import type { Metadata } from 'next';

import {
    MediaQuery,
    MediaSection,
    activeFilter,
    mediaSectionHref,
} from '@/modules/media/sections';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://bel-geek.com';

/** Агульныя метаданыя табаў старонкі «Відэа і стрымы» */
export const mediaMetadata = (
    section: MediaSection,
    query: MediaQuery,
): Metadata => {
    const filter = activeFilter(section, query);
    const url = mediaSectionHref(section.id);
    const title = `${
        filter
            ? `${section.filter.prefix}: ${filter.label}`
            : section.metaTitle
    } | Bel-Geek`;

    return {
        metadataBase: new URL(SITE_URL),
        title,
        description: section.metaDescription,
        alternates: {
            canonical: filter
                ? `${url}?${section.filter.key}=${filter.id}`
                : url,
        },
        openGraph: { title, type: 'website', url },
    };
};
