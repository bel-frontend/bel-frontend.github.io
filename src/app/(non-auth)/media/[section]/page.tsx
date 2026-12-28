import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';

import MediaPage from '@/containers/Media';
import {
    DEFAULT_MEDIA_SECTION,
    MediaQuery,
    findMediaSection,
} from '@/modules/media/sections';

import { mediaMetadata } from '../metadata';

export const revalidate = 300;

type Props = { params: { section: string }; searchParams: MediaQuery };

export function generateMetadata({ params, searchParams }: Props): Metadata {
    const section = findMediaSection(params.section);
    return section ? mediaMetadata(section, searchParams) : {};
}

export default function MediaSectionPage({ params, searchParams }: Props) {
    const section = findMediaSection(params.section);
    if (!section) {
        notFound();
    }
    // першы таб жыве на /media
    if (section.id === DEFAULT_MEDIA_SECTION.id) {
        redirect('/media');
    }
    return <MediaPage section={section} query={searchParams} />;
}
