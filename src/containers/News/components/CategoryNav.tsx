import Link from 'next/link';
import { NEWS_CATEGORIES } from '@/modules/news/api';
import styles from '../style.module.scss';

export const CategoryNav = ({ active }: { active?: string }) => (
    <nav aria-label="Катэгорыі навін" className={styles.categories}>
        <Link href="/news" className={styles.chipLarge} aria-current={!active ? 'page' : undefined}>
            Усе
        </Link>
        {NEWS_CATEGORIES.map(({ id, label }) => (
            <Link
                key={id}
                href={`/news?category=${id}`}
                className={styles.chipLarge}
                aria-current={active === id ? 'page' : undefined}
            >
                {label}
            </Link>
        ))}
    </nav>
);
