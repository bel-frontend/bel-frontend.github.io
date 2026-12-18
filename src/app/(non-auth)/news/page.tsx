import type { Metadata } from 'next';
import NewsFeed from '@/containers/News';
import { getCategoryLabel, isNewsCategory, NEWS_REVALIDATE_SECONDS } from '@/modules/news/api';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://bel-geek.com';

export const revalidate = NEWS_REVALIDATE_SECONDS;

type Props = { searchParams: { page?: string; category?: string } };

export function generateMetadata({ searchParams }: Props): Metadata {
    const category = isNewsCategory(searchParams.category) ? searchParams.category : undefined;
    const title = category
        ? `Навіны: ${getCategoryLabel(category)} | Bel-Geek`
        : 'Навіны тэхналогій па-беларуску | Bel-Geek';

    return {
        metadataBase: new URL(SITE_URL),
        title,
        description: 'Свежыя навіны тэхналогій, софту, навукі і гульняў па-беларуску. Без палітыкі.',
        alternates: { canonical: category ? `/news?category=${category}` : '/news' },
        openGraph: { title, type: 'website', url: '/news' },
    };
}

export default function NewsPage({ searchParams }: Props) {
    const page = Math.max(1, Number.parseInt(searchParams.page ?? '1', 10) || 1);
    return <NewsFeed page={page} category={searchParams.category} />;
}
