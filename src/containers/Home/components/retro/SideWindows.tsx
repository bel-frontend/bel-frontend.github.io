'use client';
import React from 'react';
import Link from 'next/link';

import { TagCloudItem } from '@/modules/artickles/types/article';
import { useTranslation } from '@/modules/i18next';
import { SHOWCASE_PROJECTS, SOCIAL_LINKS, SUPPORT_URL } from '@/constants/navigation';
import { PixelIcon, Win, retro as r } from '@/components/Retro';

import { tagHref } from './Explorer';
import style from './home.module.scss';

const TOP_TAGS = 12;
const host = (url: string) => url.replace(/^https?:\/\//, '').replace(/\/.*$/, '');

export const ProjectsWin = () => {
    const { t } = useTranslation();
    return (
        <Win
            id="projects"
            icon="folder"
            title={t('home.projects_title')}
            collapsible
            active={false}
            status={[t('retro.projects_count', { count: SHOWCASE_PROJECTS.length }), t('home.projects_eyebrow')]}
        >
            <ul className={style.projGrid}>
                {SHOWCASE_PROJECTS.map((project) => (
                    <li key={project.href}>
                        <a
                            className={style.proj}
                            href={project.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            title={project.key ? t(`home.projects.${project.key}_description`) : undefined}
                        >
                            <PixelIcon name={project.icon || 'globe'} size={32} />
                            <span>{project.label}</span>
                            <small>{host(project.href)}</small>
                        </a>
                    </li>
                ))}
            </ul>
        </Win>
    );
};

export const TopicsWin = ({ tags }: { tags: TagCloudItem[] }) => {
    const { t } = useTranslation();
    const topTags = [...tags].sort((a, b) => b.count - a.count).slice(0, TOP_TAGS);
    if (!topTags.length) {
        return null;
    }
    return (
        <Win icon="star" title={t('home.topics_title')} collapsible active={false}>
            <div className={style.topics}>
                {topTags.map(({ tag, count }) => (
                    <Link key={tag} href={tagHref(tag)}>
                        #{tag} <small>{count}</small>
                    </Link>
                ))}
            </div>
        </Win>
    );
};

export const CourseWin = () => {
    const { t } = useTranslation();
    return (
        <Win icon="cap" title={`${t('nav.lessons')} — AWS AI Practitioner`} body="face" collapsible active={false}>
            <div className={style.dialog}>
                <PixelIcon name="cap" size={32} />
                <div>
                    <p>
                        <b>{t('retro.course_loading')}</b>
                    </p>
                    <p>{t('home.course_text')}</p>
                    <div className={`${r.sunken} ${style.progress}`} aria-hidden="true">
                        <i />
                    </div>
                </div>
                <div className={style.actions}>
                    <Link className={`${r.btn} ${r.btnDefault}`} href="/lessons">
                        {t('home.course_cta')}
                    </Link>
                </div>
            </div>
        </Win>
    );
};

export const SupportWin = () => {
    const { t } = useTranslation();
    return (
        <Win icon="coffee" title={t('home.support_title')} body="face" collapsible active={false}>
            <div className={style.dialog}>
                <PixelIcon name="coffee" size={32} />
                <p>{t('retro.support_question')}</p>
                <div className={style.actions}>
                    <a className={`${r.btn} ${r.btnDefault}`} href={SUPPORT_URL} target="_blank" rel="noopener noreferrer">
                        {t('retro.yes')}
                    </a>
                    <a className={r.btn} href={SUPPORT_URL} target="_blank" rel="noopener noreferrer">
                        {t('retro.of_course')}
                    </a>
                </div>
            </div>
        </Win>
    );
};

export const CommunityWin = () => {
    const { t } = useTranslation();
    return (
        <Win icon="chat" title={t('nav.community')} body="face" collapsible active={false}>
            <div className={style.dialog}>
                <PixelIcon name="chat" size={32} />
                <p>{t('home.community_text')}</p>
                <div className={style.actions}>
                    {SOCIAL_LINKS.map((link) => (
                        <a
                            key={link.href}
                            className={`${r.btn} ${r.btnSmall}`}
                            href={link.href}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <span className={style.badge} style={{ background: link.color }} aria-hidden="true">
                                {link.short}
                            </span>
                            {link.label}
                        </a>
                    ))}
                </div>
            </div>
        </Win>
    );
};
