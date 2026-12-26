import type { Metadata } from 'next';
import GamesCatalog from '@/containers/Games';
import { GAMES_REVALIDATE_SECONDS } from '@/modules/games/api';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://bel-geek.com';

export const revalidate = GAMES_REVALIDATE_SECONDS;

export const metadata: Metadata = {
    metadataBase: new URL(SITE_URL),
    title: 'Гульні | Bel-Geek',
    description:
        'Браўзерныя open-source гульні, у якія можна гуляць проста на сайце, і спасылкі на цікавыя гульні.',
    alternates: { canonical: '/games' },
    openGraph: { title: 'Гульні | Bel-Geek', type: 'website', url: '/games' },
};

type Props = { searchParams: { tag?: string } };

export default function GamesPage({ searchParams }: Props) {
    return <GamesCatalog tag={searchParams.tag} />;
}
