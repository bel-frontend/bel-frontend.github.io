import type { Metadata } from 'next';
import MediaPage from '@/containers/Media';
import { getMediaTopicLabel, isMediaTopic } from '@/modules/media/api';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://bel-geek.com';

export const revalidate = 300;

type Props = { searchParams: { page?: string; topic?: string; channel?: string } };

export function generateMetadata({ searchParams }: Props): Metadata {
    const topic = isMediaTopic(searchParams.topic) ? searchParams.topic : undefined;
    const title = topic ? `Відэа: ${getMediaTopicLabel(topic)} | Bel-Geek` : 'Відэа і стрымы супольнасці | Bel-Geek';

    return {
        metadataBase: new URL(SITE_URL),
        title,
        description: 'Відэа і трансляцыі ўдзельнікаў супольнасці Bel-Geek: гульні, жалеза і тэхналогіі па-беларуску.',
        alternates: { canonical: topic ? `/media?topic=${topic}` : '/media' },
        openGraph: { title, type: 'website', url: '/media' },
    };
}

export default function Media({ searchParams }: Props) {
    const page = Math.max(1, Number.parseInt(searchParams.page ?? '1', 10) || 1);
    const channel = /^[a-f0-9]{24}$/.test(searchParams.channel ?? '') ? searchParams.channel : undefined;
    return <MediaPage page={page} topic={searchParams.topic} channel={channel} />;
}
