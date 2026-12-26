import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';

import { GameView } from '@/containers/Games/GameView';
import { GAMES_REVALIDATE_SECONDS, fetchGame } from '@/modules/games/api';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://bel-geek.com';

export const revalidate = GAMES_REVALIDATE_SECONDS;

type Props = { params: { id: string } };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const game = await fetchGame(params.id);
    if (!game) {
        return { title: 'Гульня не знойдзена | Bel-Geek' };
    }
    const title = `${game.title} — гуляць | Bel-Geek`;
    return {
        metadataBase: new URL(SITE_URL),
        title,
        description: game.description || undefined,
        alternates: { canonical: `/games/${game._id}` },
        openGraph: {
            title,
            type: 'website',
            url: `/games/${game._id}`,
            images: game.cover ? [game.cover] : undefined,
        },
    };
}

export default async function GamePage({ params }: Props) {
    const game = await fetchGame(params.id);
    if (!game) {
        notFound();
    }
    // спасылкі не ўбудоўваюцца — адразу на сайт гульні
    if (game.kind !== 'embed') {
        redirect(game.url);
    }
    return <GameView game={game} />;
}
