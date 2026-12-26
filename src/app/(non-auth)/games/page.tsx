import type { Metadata } from 'next';

import { GamesPage } from '@/containers/Games/GamesPage';
import { GAMES_REVALIDATE_SECONDS } from '@/modules/games/api';
import { DEFAULT_GAME_SECTION } from '@/modules/games/sections';

import { sectionMetadata } from './metadata';

export const revalidate = GAMES_REVALIDATE_SECONDS;

export const metadata: Metadata = sectionMetadata(DEFAULT_GAME_SECTION);

export default function GamesIndex({
    searchParams,
}: {
    searchParams: { tag?: string };
}) {
    return <GamesPage section={DEFAULT_GAME_SECTION} tag={searchParams.tag} />;
}
