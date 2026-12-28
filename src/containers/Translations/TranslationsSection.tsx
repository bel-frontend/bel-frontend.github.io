import Link from 'next/link';

import { PageNav } from '@/components/PageNav';
import { SuggestForm } from '@/containers/Suggest';
import news from '@/containers/News/style.module.scss';
import { fetchTranslations } from '@/modules/translations/api';
import { TRANSLATION_TYPES } from '@/modules/translations/catalog';

import { TranslationCard } from './components/TranslationCard';
import { translationsHref } from './href';
import style from './style.module.scss';

const PER_PAGE = 12;

interface TranslationsSectionProps {
    page: number;
    query: { type?: string };
}

/** Таб «Пераклады» на /media: навіны пра выхад беларускіх перакладаў фільмаў, серыялаў і анімэ */
export const TranslationsSection = async ({
    page,
    query,
}: TranslationsSectionProps) => {
    const activeType = TRANSLATION_TYPES.find(({ id }) => id === query.type);
    const { items, total } = await fetchTranslations({
        type: activeType?.id,
        page,
        limit: PER_PAGE,
    });

    return (
        <>
            <nav aria-label="Што перакладзена" className={news.categories}>
                <Link
                    href={translationsHref()}
                    className={news.chipLarge}
                    aria-current={!activeType ? 'page' : undefined}
                >
                    Усе
                </Link>
                {TRANSLATION_TYPES.map(({ id, plural }) => (
                    <Link
                        key={id}
                        href={translationsHref({ type: id })}
                        className={news.chipLarge}
                        aria-current={
                            activeType?.id === id ? 'page' : undefined
                        }
                    >
                        {plural}
                    </Link>
                ))}
            </nav>

            {items.length ? (
                <div className={style.grid}>
                    {items.map((item) => (
                        <TranslationCard key={item._id} item={item} />
                    ))}
                </div>
            ) : (
                <p className={news.empty}>
                    Рэлізаў пакуль няма. Ведаеце, што выйшла па-беларуску?
                    Прапануйце ніжэй.
                </p>
            )}

            <PageNav
                label="Старонкі перакладаў"
                page={page}
                totalPages={Math.ceil(total / PER_PAGE)}
                hrefFor={(target) =>
                    translationsHref({ type: activeType?.id, page: target })
                }
            />

            <SuggestForm kind="translation" />
        </>
    );
};
