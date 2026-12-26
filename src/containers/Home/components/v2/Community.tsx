'use client';
import React from 'react';
import Link from 'next/link';
import { useSelector } from 'react-redux';
import AddIcon from '@mui/icons-material/Add';

import { currentUserIsAuth } from '@/modules/auth';
import { useTranslation } from '@/modules/i18next';
import { SOCIAL_LINKS } from '@/constants/navigation';

import style from './home.module.scss';

export const Community = () => {
    const { t } = useTranslation();
    const userIsAuth = useSelector(currentUserIsAuth);

    return (
        <section className={`${style.section} ${style.community}`}>
            <div className={`${style.tile} ${style.ctaBig}`}>
                <h2>{t('home.community_title')}</h2>
                <p>{t('home.community_text')}</p>
                <Link className={`${style.btn} ${style.btnLight}`} href={userIsAuth ? '/editor/add' : '/login'}>
                    <AddIcon fontSize="small" />
                    {t('home.hero_author')}
                </Link>
            </div>
            <div className={style.socials}>
                {SOCIAL_LINKS.map((link) => (
                    <a
                        key={link.href}
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`${style.tile} ${style.social}`}
                    >
                        <span className={style.socialIc} style={{ background: link.color }}>
                            {link.short ?? link.label.slice(0, 2)}
                        </span>
                        <b>{link.label}</b>
                    </a>
                ))}
            </div>
        </section>
    );
};
