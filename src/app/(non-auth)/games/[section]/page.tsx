import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';

import { GamesPage } from '@/containers/Games/GamesPage';
import { GAMES_REVALIDATE_SECONDS } from '@/modules/games/api';
import {
    DEFAULT_GAME_SECTION,
    findGameSection,
} from '@/modules/games/sections';

import { sectionMetadata } from '../metadata';

export const revalidate = GAMES_REVALIDATE_SECONDS;

type Props = { params: { section: string }; searchParams: { tag?: string } };

export function generateMetadata({ params }: Props): Metadata {
    const section = findGameSection(params.section);
    return section ? sectionMetadata(section) : {};
}

export default function GamesSection({ params, searchParams }: Props) {
    const section = findGameSection(params.section);
    if (!section) {
        notFound();
    }
    // першы раздзел жыве на /games
    if (section.id === DEFAULT_GAME_SECTION.id) {
        redirect('/games');
    }
    return <GamesPage section={section} tag={searchParams.tag} />;
}
