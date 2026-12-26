'use client';
import React from 'react';
import Link from 'next/link';
import { useSelector } from 'react-redux';

import { currentUserIsAuth } from '@/modules/auth';
import { useTranslation } from '@/modules/i18next';
import { retro as r } from '@/components/Retro';

import style from './home.module.scss';

const counter = (value: number) => String(Math.max(0, value)).padStart(6, '0');

export const Hero = ({
    stats,
}: {
    stats: { value: number; labelKey: string }[];
}) => {
    const { t } = useTranslation();
    const userIsAuth = useSelector(currentUserIsAuth);

    return (
        <div className={style.hero}>
            <h1>
                {t('home.hero_title')} <b>{t('home.hero_title_accent')}</b>
                <span className={style.blink} aria-hidden="true">
                    _
                </span>
            </h1>
            <p>{t('retro.hero_lead')}</p>
            {/* кампактны блок: кнопкі і лічыльнікі ў адзін радок, каб свежы артыкул быў бачны адразу */}
            <div className={style.heroBar}>
                <div className={style.row}>
                    <a
                        className={`${r.btn} ${r.btnDefault}`}
                        href="#all-articles"
                    >
                        {t('home.hero_read')}
                    </a>
                    <Link
                        className={r.btn}
                        href={userIsAuth ? '/editor/add' : '/login'}
                    >
                        ✎ {t('home.hero_author')}
                    </Link>
                </div>
                <div className={style.counters}>
                    {stats
                        .filter((stat) => stat.value > 0)
                        .map((stat) => (
                            <div key={stat.labelKey} className={style.counter}>
                                <span className="retro-only">
                                    {counter(stat.value)}
                                </span>
                                <span className="classic-only">
                                    {stat.value}
                                </span>
                                <small>{t(stat.labelKey)}</small>
                            </div>
                        ))}
                </div>
            </div>
        </div>
    );
};
