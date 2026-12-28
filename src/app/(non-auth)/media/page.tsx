import type { Metadata } from 'next';

import MediaPage from '@/containers/Media';
import { DEFAULT_MEDIA_SECTION, MediaQuery } from '@/modules/media/sections';

import { mediaMetadata } from './metadata';

export const revalidate = 300;

type Props = { searchParams: MediaQuery };

export function generateMetadata({ searchParams }: Props): Metadata {
    return mediaMetadata(DEFAULT_MEDIA_SECTION, searchParams);
}

export default function Media({ searchParams }: Props) {
    return <MediaPage section={DEFAULT_MEDIA_SECTION} query={searchParams} />;
}
