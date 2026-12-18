import Link from 'next/link';
import { notFound } from 'next/navigation';

import { fetchNewsById, fetchNewsList, formatNewsDate, getCategoryLabel, NewsItem } from '@/modules/news/api';
import { NewsCard } from './components/NewsCard';
import { AdminHideButton } from './components/AdminHideButton';
import styles from './style.module.scss';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://bel-geek.com';

const buildJsonLd = (news: NewsItem) => ({
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: news.title,
    description: news.content.slice(0, 200),
    inLanguage: 'be',
    datePublished: news.publishedAt,
    dateModified: news.createdAt,
    image: news.imageUrl ? [news.imageUrl] : undefined,
    mainEntityOfPage: `${SITE_URL}/news/${news._id}`,
    isBasedOn: news.link,
    publisher: { '@type': 'Organization', name: 'Bel-Geek', url: SITE_URL },
});

const NewsDetail = async ({ id }: { id: string }) => {
    const news = await fetchNewsById(id);
    if (!news) {
        notFound();
    }

    const { items: related } = await fetchNewsList({ limit: 4, category: news.category });
    const relatedItems = related.filter((item) => item._id !== news._id).slice(0, 3);

    return (
        <main className={styles.page}>
            <script
                type="application/ld+json"
                // JSON.stringify + замена '<' абараняе ад закрыцця тэга праз кантэнт
                dangerouslySetInnerHTML={{ __html: JSON.stringify(buildJsonLd(news)).replace(/</g, '\\u003c') }}
            />
            <nav aria-label="Навігацыя" className={styles.breadcrumbs}>
                <Link href="/news">Навіны</Link>
                <span aria-hidden="true">/</span>
                <Link href={`/news?category=${news.category}`}>{getCategoryLabel(news.category)}</Link>
            </nav>

            <article className={styles.detail}>
                <h1 className={styles.detailTitle}>{news.title}</h1>
                <div className={styles.meta}>
                    <span>{news.source}</span>
                    <time dateTime={news.publishedAt}>{formatNewsDate(news.publishedAt)}</time>
                </div>
                {news.imageUrl ? (
                    <div className={styles.detailMedia}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={news.imageUrl} alt="" referrerPolicy="no-referrer" />
                    </div>
                ) : null}
                <div className={styles.detailContent}>
                    {news.content
                        .split(/\n+/)
                        .filter(Boolean)
                        .map((paragraph, index) => (
                            <p key={index}>{paragraph}</p>
                        ))}
                </div>
                <a className={styles.sourceLink} href={news.link} target="_blank" rel="noopener noreferrer nofollow">
                    Чытаць арыгінал на {news.source || 'крыніцы'} ↗
                </a>
                <AdminHideButton id={news._id} />
            </article>

            {relatedItems.length ? (
                <section aria-labelledby="related-title" className={styles.related}>
                    <h2 id="related-title">Яшчэ ў катэгорыі «{getCategoryLabel(news.category)}»</h2>
                    <div className={styles.grid}>
                        {relatedItems.map((item) => (
                            <NewsCard key={item._id} item={item} />
                        ))}
                    </div>
                </section>
            ) : null}
        </main>
    );
};

export default NewsDetail;
