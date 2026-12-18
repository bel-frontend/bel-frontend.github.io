import Link from 'next/link';
import classNames from 'classnames';

import { NewsItem, formatNewsDate, getCategoryLabel } from '@/modules/news/api';
import styles from '../style.module.scss';

export const NewsCard = ({ item, featured = false }: { item: NewsItem; featured?: boolean }) => {
    const href = `/news/${item._id}`;

    return (
        <article className={classNames(styles.card, { [styles.cardFeatured]: featured })}>
            {item.imageUrl ? (
                <div className={styles.cardMedia}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src={item.imageUrl}
                        alt=""
                        loading={featured ? 'eager' : 'lazy'}
                        decoding="async"
                        referrerPolicy="no-referrer"
                    />
                </div>
            ) : null}
            <div className={styles.cardBody}>
                <div className={styles.meta}>
                    <Link href={`/news?category=${item.category}`} className={styles.chip}>
                        {getCategoryLabel(item.category)}
                    </Link>
                    <span>{item.source}</span>
                    <time dateTime={item.publishedAt}>{formatNewsDate(item.publishedAt)}</time>
                </div>
                <h2 className={styles.cardTitle}>
                    <Link href={href} className={styles.cardLink}>
                        {item.title}
                    </Link>
                </h2>
                <p className={styles.excerpt}>{item.content}</p>
            </div>
        </article>
    );
};
