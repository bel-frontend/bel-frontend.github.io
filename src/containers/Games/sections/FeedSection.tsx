import { TOPIC_FEEDS } from '@/modules/topics/feeds';
import { TopicFeed } from '@/containers/TopicFeed';

import type { SectionProps } from './types';

/** Таб-стужка: агульная тэматычная стужка (той самы кампанент, што і на старонцы «Жалеза») */
export const FeedSection = ({ section }: SectionProps) =>
    section.feed ? (
        <TopicFeed feed={TOPIC_FEEDS[section.feed]} empty={section.empty} />
    ) : null;
