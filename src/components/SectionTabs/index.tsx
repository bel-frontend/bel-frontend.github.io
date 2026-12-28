import Link from 'next/link';

import style from './style.module.scss';

export interface SectionTab {
    id: string;
    label: string;
    href: string;
}

interface SectionTabsProps {
    /** Подпіс навігацыі для чытачоў экрана */
    label: string;
    items: SectionTab[];
    activeId: string;
}

/** Табы раздзелаў старонкі: звычайныя спасылкі, без JS. Спіс дае рэестр раздзела */
export const SectionTabs = ({ label, items, activeId }: SectionTabsProps) => (
    <nav aria-label={label} className={style.tabs}>
        {items.map((item) => (
            <Link
                key={item.id}
                href={item.href}
                className={style.tab}
                aria-current={item.id === activeId ? 'page' : undefined}
            >
                {item.label}
            </Link>
        ))}
    </nav>
);
