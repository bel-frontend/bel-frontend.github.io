import Link from 'next/link';

import style from './style.module.scss';

/** Колькі нумароў паказваць з кожнага боку ад бягучай старонкі */
const AROUND = 2;

interface PageNavProps {
    /** Подпіс навігацыі для чытачоў экрана */
    label: string;
    page: number;
    totalPages: number;
    hrefFor: (page: number) => string;
}

/** Серверная пагінацыя на спасылках — працуе без JS і індэксуецца */
export const PageNav = ({ label, page, totalPages, hrefFor }: PageNavProps) => {
    if (totalPages <= 1) {
        return null;
    }

    const from = Math.max(1, page - AROUND);
    const to = Math.min(totalPages, page + AROUND);
    const pages = Array.from(
        { length: Math.max(0, to - from + 1) },
        (_, i) => from + i,
    );

    return (
        <nav aria-label={label} className={style.nav}>
            {page > 1 ? (
                <Link href={hrefFor(page - 1)} rel="prev">
                    ← Навейшыя
                </Link>
            ) : null}
            {pages.map((p) => (
                <Link
                    key={p}
                    href={hrefFor(p)}
                    aria-current={p === page ? 'page' : undefined}
                >
                    {p}
                </Link>
            ))}
            {page < totalPages ? (
                <Link href={hrefFor(page + 1)} rel="next">
                    Старэйшыя →
                </Link>
            ) : null}
        </nav>
    );
};
