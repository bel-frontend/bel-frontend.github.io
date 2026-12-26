'use client';
import { AppId, findApp, openApp } from '@/modules/apps';
import { useTranslation } from '@/modules/i18next';
import { PixelIcon } from '@/components/Retro';

import style from '../style.module.scss';

/** Убудаваная праграма сайта (Сапёр, пасьянсы) з рэестра APPS: адкрываецца акном без пераходу */
export const AppCard = ({ id }: { id: AppId }) => {
    const { t } = useTranslation();
    const app = findApp(id);
    const open = () => openApp(id);

    return (
        <article className={style.card}>
            <button
                type="button"
                className={`${style.cover} ${style.coverApp}`}
                style={{ background: app.cover }}
                onClick={open}
            >
                <PixelIcon name={app.icon} size={64} />
                <span className={style.badge}>▶ Убудаваная</span>
            </button>
            <div className={style.body}>
                <button
                    type="button"
                    className={style.titleButton}
                    onClick={open}
                >
                    {t(app.titleKey)}
                </button>
                <p>{app.description}</p>
                <div className={style.tags}>
                    {app.tags.map((tag) => (
                        <span key={tag}>{tag}</span>
                    ))}
                </div>
            </div>
        </article>
    );
};
