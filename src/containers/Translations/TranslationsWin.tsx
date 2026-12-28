import Link from 'next/link';

import { Win } from '@/components/Retro';
import { fetchTranslations } from '@/modules/translations/api';

import { TranslationList } from './components/TranslationList';
import { translationsHref } from './href';
import style from './style.module.scss';

const LATEST = 4;

/** Акно «Пераклады» для галоўнай (HOME-8): апошнія рэлізы. Калі іх няма, акна няма */
export const TranslationsWin = async () => {
    const { items } = await fetchTranslations({ limit: LATEST });
    if (!items.length) {
        return null;
    }

    return (
        <Win icon="video" title="Пераклады" collapsible active={false}>
            <TranslationList items={items} />
            <p className={style.more}>
                <Link href={translationsHref()}>Усе пераклады →</Link>
            </p>
        </Win>
    );
};
