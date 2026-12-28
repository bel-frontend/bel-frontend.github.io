import { fetchNewsList, getCategoryLabel, isNewsCategory } from '@/modules/news/api';
import { PageNav } from '@/components/PageNav';
import { NewsCard } from './components/NewsCard';
import { CategoryNav } from './components/CategoryNav';
import styles from './style.module.scss';

export const NEWS_PER_PAGE = 13; // 1 вялікая + сетка 12

const newsPageHref = (page: number, category?: string) => {
    const params = new URLSearchParams();
    if (category) params.set('category', category);
    if (page > 1) params.set('page', String(page));
    const query = params.toString();
    return query ? `/news?${query}` : '/news';
};

const NewsFeed = async ({ page, category }: { page: number; category?: string }) => {
    const activeCategory = isNewsCategory(category) ? category : undefined;
    const { items, total } = await fetchNewsList({ page, limit: NEWS_PER_PAGE, category: activeCategory });
    const totalPages = Math.ceil(total / NEWS_PER_PAGE);
    const [featured, ...rest] = items;

    return (
        <div className={styles.page}>
            <header className={styles.pageHeader}>
                <p className={styles.eyebrow}>Дадатак да блога · Тэхналогіі · Навука · Гульні</p>
                <h1 className={styles.pageTitle}>
                    {activeCategory ? `Коратка: ${getCategoryLabel(activeCategory)}` : 'Коратка'}
                </h1>
                <p className={styles.lead}>
                    Кароткія пераказы тэх-навін з крыніцамі: тэхніка, софт і навука па-беларуску.
                </p>
            </header>

            <CategoryNav active={activeCategory} />

            {items.length === 0 ? (
                <p className={styles.empty}>Пакуль навін няма. Зазірніце крыху пазней.</p>
            ) : (
                <>
                    {featured && page === 1 ? <NewsCard item={featured} featured /> : null}
                    <div className={styles.grid}>
                        {(page === 1 ? rest : items).map((item) => (
                            <NewsCard key={item._id} item={item} />
                        ))}
                    </div>
                </>
            )}

            <PageNav
                label="Старонкі навін"
                page={page}
                totalPages={totalPages}
                hrefFor={(target) => newsPageHref(target, activeCategory)}
            />
        </div>
    );
};

export default NewsFeed;
