import {
    TRANSLATION_TYPES,
    TRANSLATION_VOICES,
    optionLabel,
    releaseLabel,
} from '@/modules/translations/catalog';
import type { Translation } from '@/modules/translations/types';

import style from '../style.module.scss';

/** Кампактны спіс рэлізаў са спасылкамі: акно на галоўнай і старонка аўтара */
export const TranslationList = ({ items }: { items: Translation[] }) => (
    <ul className={style.latest}>
        {items.map((item) => (
            <li key={item._id}>
                <a href={item.url} target="_blank" rel="noopener noreferrer">
                    {item.title}
                </a>
                <small>
                    {[
                        optionLabel(TRANSLATION_TYPES, item.type),
                        releaseLabel(item),
                        optionLabel(TRANSLATION_VOICES, item.voice),
                        item.team,
                    ]
                        .filter(Boolean)
                        .join(' · ')}
                </small>
            </li>
        ))}
    </ul>
);
