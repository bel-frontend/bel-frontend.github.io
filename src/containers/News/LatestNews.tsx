import Link from 'next/link';
import { fetchNewsList, formatNewsDate, getCategoryLabel } from '@/modules/news/api';
import styles from './style.module.scss';

/** Бакавая калонка «Коратка» на галоўнай: апошнія навіны, толькі загалоўкі */
export const LatestNews = async ({ limit = 5 }: { limit?: number }) => {
    const { items } = await fetchNewsList({ limit });
    if (!items.length) {
        return null;
    }

    return (
        <section aria-labelledby="latest-news-title" className={styles.latest}>
            <div className={styles.latestHeader}>
                <h2 id="latest-news-title">Коратка</h2>
                <Link href="/news">Усе навіны →</Link>
            </div>
            <p className={styles.latestLead}>Кароткія пераказы тэх-навін з крыніцамі</p>
            <ul>
                {items.map((item) => (
                    <li key={item._id}>
                        <Link href={`/news/${item._id}`}>{item.title}</Link>
                        <span className={styles.latestMeta}>
                            {getCategoryLabel(item.category)} ·{' '}
                            <time dateTime={item.publishedAt}>{formatNewsDate(item.publishedAt)}</time>
                        </span>
                    </li>
                ))}
            </ul>
        </section>
    );
};
