'use client';
import React from 'react';
import Link from 'next/link';
import AddIcon from '@mui/icons-material/Add';
import { useSelector } from 'react-redux';

import { currentUserIsAuth } from '@/modules/auth';
import { useTranslation } from '@/modules/i18next';
import { PROJECT_LINKS } from '@/constants/navigation';

import style from './home.module.scss';

interface HeroProps {
    articlesTotal: number;
    tagsTotal: number;
    projectsTotal: number;
}

export const Hero = ({ articlesTotal, tagsTotal, projectsTotal }: HeroProps) => {
    const { t } = useTranslation();
    const userIsAuth = useSelector(currentUserIsAuth);
    const featuredProjects = PROJECT_LINKS.slice(0, 3);

    const stats = [
        { value: articlesTotal, label: t('home.stat_articles') },
        { value: tagsTotal, label: t('home.stat_tags') },
        { value: projectsTotal, label: t('home.stat_projects') },
    ].filter((stat) => stat.value > 0);

    return (
        <section className={style.hero}>
            <div className={style.aurora} aria-hidden="true">
                <i />
                <i />
                <i />
            </div>
            <div className={style.wrap}>
                <div className={style.heroGrid}>
                    <div>
                        <span className={style.eyebrow}>
                            <span className={style.live} />
                            {t('home.hero_eyebrow')}
                        </span>
                        <h1 className={style.heroTitle}>
                            {t('home.hero_title')}{' '}
                            <span className={style.grad}>{t('home.hero_title_accent')}</span>
                        </h1>
                    </div>
                    <div className={style.heroSide}>
                        <p>{t('home.hero_lead')}</p>
                        <div className={style.heroCta}>
                            <a className={`${style.btn} ${style.btnBrand}`} href="#articles">
                                {t('home.hero_read')}
                            </a>
                            <Link
                                className={`${style.btn} ${style.btnGhost}`}
                                href={userIsAuth ? '/editor/add' : '/login'}
                            >
                                <AddIcon fontSize="small" />
                                {t('home.hero_author')}
                            </Link>
                        </div>
                        <div className={style.heroProjects}>
                            <span>{t('home.hero_projects')}</span>
                            {featuredProjects.map((project) => (
                                <a
                                    key={project.href}
                                    href={project.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    style={{ '--c': project.color } as React.CSSProperties}
                                >
                                    {project.label}
                                </a>
                            ))}
                            <a className={style.more} href="#projects">
                                +{projectsTotal - featuredProjects.length}
                            </a>
                        </div>
                    </div>
                </div>
                {stats.length ? (
                    <div className={style.stats}>
                        {stats.map((stat) => (
                            <div key={stat.label} className={style.stat}>
                                <b>{stat.value.toLocaleString('be-BY')}</b>
                                <span>{stat.label}</span>
                            </div>
                        ))}
                    </div>
                ) : null}
            </div>
        </section>
    );
};
