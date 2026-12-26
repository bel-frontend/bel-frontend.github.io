'use client';
import { openApp } from '@/modules/apps';
import { PixelIcon } from '@/components/Retro';

import style from '../style.module.scss';

/** «Сапёр» — убудаваная праграма сайта, адкрываецца акном без пераходу */
export const SaperCard = () => (
    <article className={style.card}>
        <button
            type="button"
            className={`${style.cover} ${style.coverSaper}`}
            onClick={() => openApp('saper')}
        >
            <PixelIcon name="mine" size={64} />
            <span className={style.badge}>Убудаваная</span>
        </button>
        <div className={style.body}>
            <button
                type="button"
                className={style.titleButton}
                onClick={() => openApp('saper')}
            >
                Сапёр
            </button>
            <p>
                Класіка на час: адкрыйце ўсе клеткі і не падарвіцеся. Тры
                ўзроўні складанасці.
            </p>
            <div className={style.tags}>
                <span>галаваломка</span>
                <span>bel-geek</span>
            </div>
        </div>
    </article>
);
