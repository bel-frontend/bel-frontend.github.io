import moment from 'moment';

import {
    TRANSLATION_TYPES,
    TRANSLATION_VOICES,
    optionLabel,
    releaseLabel,
} from '@/modules/translations/catalog';
import type { Translation } from '@/modules/translations/types';

import style from '../style.module.scss';

/** Картка рэліза. Уласнай старонкі няма: спасылка вядзе да каманды, якая зрабіла пераклад */
export const TranslationCard = ({ item }: { item: Translation }) => {
    const original = [item.originalTitle, item.year].filter(Boolean).join(', ');
    const release = releaseLabel(item);

    return (
        <article className={style.card}>
            <div className={style.cover}>
                {item.cover ? (
                    <img
                        src={item.cover}
                        alt=""
                        loading="lazy"
                        referrerPolicy="no-referrer"
                    />
                ) : (
                    <span aria-hidden="true">🎬</span>
                )}
            </div>
            <div className={style.body}>
                <h2 className={style.title}>{item.title}</h2>
                {original ? (
                    <p className={style.muted}>{original}</p>
                ) : null}
                <p className={style.facts}>
                    <span>{optionLabel(TRANSLATION_TYPES, item.type)}</span>
                    <span>{optionLabel(TRANSLATION_VOICES, item.voice)}</span>
                    {release ? <b>{release}</b> : null}
                </p>
                {item.description ? (
                    <p className={style.description}>{item.description}</p>
                ) : null}
                <p className={style.footer}>
                    <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        {item.team} ↗
                    </a>
                    {item.publishedAt ? (
                        <time dateTime={item.publishedAt}>
                            {moment(item.publishedAt).format('DD.MM.YYYY')}
                        </time>
                    ) : null}
                </p>
            </div>
        </article>
    );
};
