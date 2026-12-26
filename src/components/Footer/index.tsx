'use client';
import React from 'react';
import Link from 'next/link';
import { useTranslation } from '@/modules/i18next';
import { LanguageToggle } from '@/components/LanguageSwitcher';
import {
    SECTION_LINKS,
    PROJECT_LINKS,
    SOCIAL_LINKS,
    SUPPORT_URL,
} from '@/constants/navigation';

import headerStyle from '../Header/style.module.scss';
import style from './style.module.scss';

export const Footer = () => {
    const { t } = useTranslation();
    const year = new Date().getFullYear();

    return (
        <footer className={style.footer}>
            <div className={style.wrap}>
                <div className={style.grid}>
                    <div className={style.brand}>
                        <Link className={style.logo} href="/">
                            <span className={style.logoMark} aria-hidden="true" />
                            Bel-Geek
                        </Link>
                        <p>{t('footer.tagline')}</p>
                        <LanguageToggle className={headerStyle.lang} />
                    </div>

                    <nav aria-label={t('nav.sections')}>
                        <h4>{t('nav.sections')}</h4>
                        <ul>
                            {SECTION_LINKS.map((item) => (
                                <li key={item.href}>
                                    <Link href={item.href}>{t(item.labelKey)}</Link>
                                </li>
                            ))}
                            <li>
                                <Link href="/editor/add">{t('footer.become_author')}</Link>
                            </li>
                        </ul>
                    </nav>

                    <nav aria-label={t('nav.projects')}>
                        <h4>{t('nav.projects')}</h4>
                        <ul>
                            {PROJECT_LINKS.map((project) => (
                                <li key={project.href}>
                                    <a href={project.href} target="_blank" rel="noopener noreferrer">
                                        {project.label}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </nav>

                    <nav aria-label={t('nav.community')}>
                        <h4>{t('nav.community')}</h4>
                        <ul>
                            {SOCIAL_LINKS.map((link) => (
                                <li key={link.href}>
                                    <a href={link.href} target="_blank" rel="noopener noreferrer">
                                        {link.label}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </nav>
                </div>

                <div className={style.bottom}>
                    <span>
                        © {year} Bel-Geek — {t('footer.disclaimer')}
                    </span>
                    <a href={SUPPORT_URL} target="_blank" rel="noopener noreferrer">
                        ☕ {t('footer.support')}
                    </a>
                </div>
            </div>
        </footer>
    );
};
