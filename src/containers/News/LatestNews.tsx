import Link from 'next/link';
import { Win } from '@/components/Retro';
import {
    fetchNewsList,
    formatNewsDate,
    getCategoryLabel,
} from '@/modules/news/api';
import styles from './latest.module.scss';

/** Бакавое акно «Коратка» на галоўнай: апошнія навіны ў выглядзе нататніка */
export const LatestNews = async ({ limit = 5 }: { limit?: number }) => {
    const { items } = await fetchNewsList({ limit });
    if (!items.length) {
        return null;
    }

    return (
        <Win
            icon="news"
            title={
                <>
                    <span className="retro-only">Коратка.txt — Нататнік</span>
                    <span className="classic-only">Коратка: апошнія навіны</span>
                </>
            }
            className={styles.notepad}
            collapsible
            active={false}
            menubar={
                <>
                    <span className="retro-only">
                        <u>Ф</u>айл
                    </span>
                    <span className="retro-only">
                        <u>П</u>раўка
                    </span>
                    <Link href="/news">
                        <span className="retro-only">Усе нататкі →</span>
                        <span className="classic-only">Усе навіны →</span>
                    </Link>
                </>
            }
        >
            <div className={styles.paper}>
                <p className={styles.comment}>
                    ; кароткія пераказы тэх-навін з крыніцамі
                </p>
                <ul>
                    {items.map((item) => (
                        <li key={item._id}>
                            <Link href={`/news/${item._id}`}>
                                <span className={styles.prompt}>&gt; </span>
                                {item.title}
                            </Link>
                            <span className={styles.meta}>
                                {getCategoryLabel(item.category)} ·{' '}
                                {item.source ? `${item.source} · ` : ''}
                                <time dateTime={item.publishedAt}>
                                    {formatNewsDate(item.publishedAt)}
                                </time>
                            </span>
                        </li>
                    ))}
                </ul>
            </div>
        </Win>
    );
};
