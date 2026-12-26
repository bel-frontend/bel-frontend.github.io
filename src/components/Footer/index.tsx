'use client';
import React from 'react';
import Link from 'next/link';
import { useTranslation } from '@/modules/i18next';
import { SECTION_LINKS, PROJECT_LINKS, SOCIAL_LINKS, SUPPORT_URL } from '@/constants/navigation';
import { PixelIcon, Win } from '@/components/Retro';

import style from './style.module.scss';

/** Футэр — акно «Пра Bel-Geek» унізе стала */
export const Footer = () => {
    const { t } = useTranslation();
    const year = new Date().getFullYear();

    return (
        <footer className={style.footer}>
            <Win
                as="div"
                titleAs="div"
                title={t('retro.about_title')}
                icon="info"
                active={false}
                status={[
                    `© ${year} Bel-Geek — ${t('footer.disclaimer')}`,
                    <a key="support" href={SUPPORT_URL} target="_blank" rel="noopener noreferrer">
                        ☕ {t('footer.support')}
                    </a>,
                ]}
            >
                <div className={style.grid}>
                    <div className={style.brand}>
                        <Link className={style.logo} href="/">
                            Bel<b>-</b>Geek
                        </Link>
                        <p>{t('footer.tagline')}</p>
                    </div>

                    <nav aria-label={t('nav.sections')}>
                        <h2>{t('nav.sections')}</h2>
                        <ul>
                            {SECTION_LINKS.map((item) => (
                                <li key={item.href}>
                                    <Link href={item.href}>
                                        <PixelIcon name={item.icon} />
                                        {t(item.labelKey)}
                                    </Link>
                                </li>
                            ))}
                            <li>
                                <Link href="/editor/add">
                                    <PixelIcon name="pencil" />
                                    {t('footer.become_author')}
                                </Link>
                            </li>
                        </ul>
                    </nav>

                    <nav aria-label={t('nav.projects')}>
                        <h2>{t('nav.projects')}</h2>
                        <ul>
                            {PROJECT_LINKS.map((project) => (
                                <li key={project.href}>
                                    <a href={project.href} target="_blank" rel="noopener noreferrer">
                                        {project.icon ? <PixelIcon name={project.icon} /> : null}
                                        {project.label}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </nav>

                    <nav aria-label={t('nav.community')}>
                        <h2>{t('nav.community')}</h2>
                        <ul>
                            {SOCIAL_LINKS.map((link) => (
                                <li key={link.href}>
                                    <a href={link.href} target="_blank" rel="noopener noreferrer">
                                        <span className={style.badge} style={{ background: link.color }} aria-hidden="true">
                                            {link.short}
                                        </span>
                                        {link.label}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </nav>
                </div>
            </Win>
        </footer>
    );
};
