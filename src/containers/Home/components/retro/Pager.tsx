'use client';
import React from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

import { useTranslation } from '@/modules/i18next';
import { retro as r } from '@/components/Retro';

import style from './home.module.scss';

/** Нумары старонак з «…»: 1 … 4 5 6 … 14 */
const pageList = (page: number, count: number): (number | null)[] => {
    const pages = new Set([1, count, page - 1, page, page + 1].filter((p) => p >= 1 && p <= count));
    const sorted = Array.from(pages).sort((a, b) => a - b);
    return sorted.flatMap((p, index) => (index && p - sorted[index - 1] > 1 ? [null, p] : [p]));
};

export const Pager = ({ total, size, page }: { total: number; size: number; page: number }) => {
    const { t } = useTranslation();
    const searchParams = useSearchParams();
    const count = Math.ceil(total / size);
    if (count <= 1) {
        return null;
    }

    // фільтры (пошук, тэгі) захоўваюцца пры пераходзе па старонках
    const hrefFor = (target: number) => {
        const params = new URLSearchParams(searchParams.toString());
        params.set('page', String(target));
        params.set('size', String(size));
        return `/?${params.toString()}#articles`;
    };

    return (
        <nav className={style.pager} aria-label={t('retro.pages')}>
            {page > 1 ? (
                <Link className={`${r.btn} ${r.btnSmall}`} href={hrefFor(page - 1)} aria-label={t('retro.prev_page')}>
                    ◄
                </Link>
            ) : null}
            {pageList(page, count).map((p, index) =>
                p === null ? (
                    <span key={`gap-${index}`} className={style.gap}>
                        …
                    </span>
                ) : (
                    <Link
                        key={p}
                        className={`${r.btn} ${r.btnSmall}`}
                        href={hrefFor(p)}
                        aria-current={p === page ? 'page' : undefined}
                    >
                        {p}
                    </Link>
                ),
            )}
            {page < count ? (
                <Link className={`${r.btn} ${r.btnSmall}`} href={hrefFor(page + 1)} aria-label={t('retro.next_page')}>
                    ►
                </Link>
            ) : null}
        </nav>
    );
};
