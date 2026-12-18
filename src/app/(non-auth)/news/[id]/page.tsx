import type { Metadata } from 'next';
import NewsDetail from '@/containers/News/NewsDetail';
import { fetchNewsById, NEWS_REVALIDATE_SECONDS } from '@/modules/news/api';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://bel-geek.com';

export const revalidate = NEWS_REVALIDATE_SECONDS;

type Props = { params: { id: string } };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const news = await fetchNewsById(params.id);
    if (!news) {
        return { title: 'Навіна не знойдзена | Bel-Geek' };
    }

    const description = news.content.slice(0, 160);
    return {
        metadataBase: new URL(SITE_URL),
        title: `${news.title} | Bel-Geek`,
        description,
        alternates: { canonical: `/news/${news._id}` },
        openGraph: {
            title: news.title,
            description,
            type: 'article',
            url: `/news/${news._id}`,
            publishedTime: news.publishedAt,
            images: news.imageUrl ? [news.imageUrl] : undefined,
        },
        twitter: { card: news.imageUrl ? 'summary_large_image' : 'summary', title: news.title, description },
    };
}

export default function NewsItemPage({ params }: Props) {
    return <NewsDetail id={params.id} />;
}
