import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';

import { GameView } from '@/containers/Games/GameView';
import {
    GAMES_REVALIDATE_SECONDS,
    fetchGame,
    gameHref,
    hasOwnPage,
} from '@/modules/games/api';
import { findGameSection } from '@/modules/games/sections';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://bel-geek.com';

export const revalidate = GAMES_REVALIDATE_SECONDS;

type Props = { params: { section: string; id: string } };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const game = await fetchGame(params.id);
    if (!game) {
        return { title: 'Не знойдзена | Bel-Geek' };
    }
    const title = `${game.title} | Bel-Geek`;
    const url = `/games/${game.section}/${game._id}`;
    return {
        metadataBase: new URL(SITE_URL),
        title,
        description: game.description || undefined,
        alternates: { canonical: url },
        openGraph: {
            title,
            type: 'website',
            url,
            images: game.cover ? [game.cover] : undefined,
        },
    };
}

export default async function GameEntry({ params }: Props) {
    const game = await fetchGame(params.id);
    const section = findGameSection(game?.section);
    if (!game || !section) {
        notFound();
    }
    // без сваёй старонкі — адразу на сайт; іншы раздзел у адрасе — на правільны адрас
    if (!hasOwnPage(game) || game.section !== params.section) {
        redirect(gameHref(game));
    }
    return <GameView game={game} section={section} />;
}
