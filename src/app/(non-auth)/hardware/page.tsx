import type { Metadata } from 'next';

import { TopicPage } from '@/containers/TopicFeed/TopicPage';
import { NEWS_REVALIDATE_SECONDS } from '@/modules/news/api';
import { TOPIC_FEEDS } from '@/modules/topics/feeds';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://bel-geek.com';
const feed = TOPIC_FEEDS.hardware;

export const revalidate = NEWS_REVALIDATE_SECONDS;

export const metadata: Metadata = {
    metadataBase: new URL(SITE_URL),
    title: `${feed.page.title} | Bel-Geek`,
    description: feed.page.lead,
    alternates: { canonical: feed.page.path },
    openGraph: {
        title: `${feed.page.title} | Bel-Geek`,
        type: 'website',
        url: feed.page.path,
    },
};

export default function HardwarePage() {
    return <TopicPage feed={feed} />;
}
