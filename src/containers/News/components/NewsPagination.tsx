import Link from 'next/link';
import styles from '../style.module.scss';

const buildHref = (page: number, category?: string) => {
    const params = new URLSearchParams();
    if (category) params.set('category', category);
    if (page > 1) params.set('page', String(page));
    const query = params.toString();
    return query ? `/news?${query}` : '/news';
};

/** Серверная пагінацыя на спасылках — працуе без JS і індэксуецца */
export const NewsPagination = ({
    page,
    totalPages,
    category,
}: {
    page: number;
    totalPages: number;
    category?: string;
}) => {
    if (totalPages <= 1) {
        return null;
    }

    const from = Math.max(1, page - 2);
    const to = Math.min(totalPages, page + 2);
    const pages = Array.from({ length: to - from + 1 }, (_, i) => from + i);

    return (
        <nav aria-label="Старонкі навін" className={styles.pagination}>
            {page > 1 ? (
                <Link href={buildHref(page - 1, category)} rel="prev">
                    ← Навейшыя
                </Link>
            ) : null}
            {pages.map((p) => (
                <Link key={p} href={buildHref(p, category)} aria-current={p === page ? 'page' : undefined}>
                    {p}
                </Link>
            ))}
            {page < totalPages ? (
                <Link href={buildHref(page + 1, category)} rel="next">
                    Старэйшыя →
                </Link>
            ) : null}
        </nav>
    );
};
