import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { AuthorPage } from '@/containers/Author';
import {
    AUTHORS_REVALIDATE_SECONDS,
    authorHref,
    fetchAuthor,
    fetchAuthorArticles,
    fetchAuthorTranslations,
    fetchAuthorVideos,
} from '@/modules/authors/api';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://bel-geek.com';

export const revalidate = AUTHORS_REVALIDATE_SECONDS;

type Props = { params: { slug: string }; searchParams?: { page?: string } };

const pageOf = (searchParams?: Props['searchParams']) => Math.max(1, Number(searchParams?.page) || 1);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const author = await fetchAuthor(params.slug);
    if (!author) {
        return { title: 'Аўтар не знойдзены | Bel-Geek' };
    }
    const title = `${author.displayName} — аўтар | Bel-Geek`;
    const description = author.bio?.slice(0, 160) || `Артыкулы аўтара ${author.displayName} на Bel-Geek`;
    const url = authorHref(author.slug);
    return {
        metadataBase: new URL(SITE_URL),
        title,
        description,
        alternates: { canonical: url },
        openGraph: {
            title,
            description,
            type: 'profile',
            url,
            images: author.avatar ? [author.avatar] : undefined,
        },
    };
}

export default async function AuthorRoute({ params, searchParams }: Props) {
    const page = pageOf(searchParams);
    const [author, { articles, total }, translations, videos] = await Promise.all([
        fetchAuthor(params.slug),
        fetchAuthorArticles(params.slug, page),
        fetchAuthorTranslations(params.slug),
        fetchAuthorVideos(params.slug),
    ]);
    if (!author) {
        notFound();
    }
    const jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'ProfilePage',
        mainEntity: {
            '@type': 'Person',
            name: author.displayName,
            url: `${SITE_URL}${authorHref(author.slug)}`,
            image: author.avatar || undefined,
            description: author.bio || undefined,
            sameAs: author.links?.map((link) => link.url),
        },
    };
    return (
        <>
            <script
                type="application/ld+json"
                // bio і імя — тэкст карыстальніка: экрануем «<», каб не закрыць <script>
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
            />
            <AuthorPage
                author={author}
                articles={articles}
                total={total}
                page={page}
                videos={videos}
                translations={translations}
            />
        </>
    );
}
