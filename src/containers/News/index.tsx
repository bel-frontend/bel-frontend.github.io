import { fetchNewsList, getCategoryLabel, isNewsCategory } from '@/modules/news/api';
import { NewsCard } from './components/NewsCard';
import { CategoryNav } from './components/CategoryNav';
import { NewsPagination } from './components/NewsPagination';
import styles from './style.module.scss';

export const NEWS_PER_PAGE = 13; // 1 вялікая + сетка 12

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
                    Кароткія пераказы тэх-навін з крыніцамі: тэхніка, софт і навука па-беларуску. Без палітыкі.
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

            <NewsPagination page={page} totalPages={totalPages} category={activeCategory} />
        </div>
    );
};

export default NewsFeed;
