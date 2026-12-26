import { TopicFeed as TopicFeedConfig } from '@/modules/topics/feeds';
import news from '@/containers/News/style.module.scss';

import { TopicFeed } from '.';

/** Асобная старонка тэмы (напрыклад, «Жалеза»): загаловак з рэестра + тэматычная стужка */
export const TopicPage = ({ feed }: { feed: TopicFeedConfig }) => (
    <div className={news.page}>
        {feed.page ? (
            <header className={news.pageHeader}>
                <p className={news.eyebrow}>{feed.page.eyebrow}</p>
                <h1 className={news.pageTitle}>{feed.page.title}</h1>
                <p className={news.lead}>{feed.page.lead}</p>
            </header>
        ) : null}
        <TopicFeed feed={feed} />
    </div>
);
