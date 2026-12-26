'use client';
import React from 'react';
import ArrowOutwardIcon from '@mui/icons-material/ArrowOutward';
import TranslateRoundedIcon from '@mui/icons-material/TranslateRounded';
import CasinoRoundedIcon from '@mui/icons-material/CasinoRounded';
import ChildCareRoundedIcon from '@mui/icons-material/ChildCareRounded';
import EditNoteRoundedIcon from '@mui/icons-material/EditNoteRounded';
import DescriptionRoundedIcon from '@mui/icons-material/DescriptionRounded';
import ForumRoundedIcon from '@mui/icons-material/ForumRounded';

import { useTranslation } from '@/modules/i18next';

import style from './home.module.scss';

const BIG = [
    { key: 'goman', url: 'https://goman.live', color: '#10b981', Icon: TranslateRoundedIcon },
    { key: 'dnd', url: 'https://dnd.bel-geek.com', color: '#f97316', Icon: CasinoRoundedIcon },
    { key: 'zaspa', url: 'https://zaspa.online', color: '#f59e0b', Icon: ChildCareRoundedIcon },
] as const;

const SMALL = [
    { key: 'composer', url: 'https://composer.bel-geek.com', color: '#8b5cf6', Icon: EditNoteRoundedIcon },
    { key: 'passcv', url: 'https://passcv.app', color: '#22c55e', Icon: DescriptionRoundedIcon },
    { key: 'discord', url: 'https://discord.gg/TDuFF4kAJ4', color: '#5865f2', Icon: ForumRoundedIcon },
] as const;

export const SHOWCASE_PROJECTS_TOTAL = BIG.length + SMALL.length;

const host = (url: string) => url.replace(/^https?:\/\//, '');

/** Мініінтэрфейсы праектаў: дэкаратыўныя, без інтэрактыву */
const Mock = ({ name }: { name: (typeof BIG)[number]['key'] }) => {
    if (name === 'goman') {
        return (
            <div className={`${style.mock} ${style.mockCode}`}>
                <span className={style.mockBar}>
                    <i />
                    <i />
                    <i />
                    locales/be.json
                </span>
                <code>
                    {'{'}
                    <br />
                    &nbsp;&nbsp;&quot;cart.empty&quot;: <em>&quot;Кошык пусты&quot;</em>,
                    <br />
                    &nbsp;&nbsp;&quot;profile.save&quot;: <em>&quot;Захаваць&quot;</em>
                    <br />
                    {'}'}
                </code>
                <span className={style.mockLangs}>
                    <b>BE</b> EN PL DE UK +145
                </span>
            </div>
        );
    }
    if (name === 'dnd') {
        return (
            <div className={`${style.mock} ${style.mockDice}`}>
                <span className={style.die}>17</span>
                <span>
                    <small>Кідок на спрыт</small>
                    <b>17 + 4 = 21</b>
                    <em>Поспех!</em>
                </span>
            </div>
        );
    }
    return (
        <div className={`${style.mock} ${style.mockRings}`}>
            {[
                ['11 г', 'сон', 78],
                ['6', 'кармленняў', 60],
                ['5', 'пялюшак', 45],
            ].map(([value, label, p]) => (
                <span key={label} style={{ '--p': `${p}%` } as React.CSSProperties}>
                    <b>{value}</b>
                    <small>{label}</small>
                </span>
            ))}
        </div>
    );
};

export const Showcase = () => {
    const { t } = useTranslation();

    return (
        <section className={style.section} id="projects">
            <div className={style.sectionHead}>
                <div>
                    <span className={style.eyebrow}>{t('home.projects_eyebrow')}</span>
                    <h2>{t('home.projects_title')}</h2>
                    <p>{t('home.projects_subtitle')}</p>
                </div>
            </div>
            <div className={style.showcase}>
                {BIG.map(({ key, url, color, Icon }) => (
                    <a
                        key={key}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`${style.tile} ${style.proj}`}
                        style={{ '--c': color } as React.CSSProperties}
                    >
                        <div className={style.projVisual}>
                            <Mock name={key} />
                        </div>
                        <div className={style.projBody}>
                            <div className={style.projHead}>
                                <span className={style.projIcon}>
                                    <Icon fontSize="small" />
                                </span>
                                <span>
                                    <b>{t(`home.projects.${key}_name`)}</b>
                                    <small>{host(url)}</small>
                                </span>
                            </div>
                            <p>{t(`home.projects.${key}_description`)}</p>
                            <span className={style.projCta}>
                                {t('home.projects_cta')}
                                <ArrowOutwardIcon fontSize="inherit" />
                            </span>
                        </div>
                    </a>
                ))}
            </div>
            <div className={style.moreProjects}>
                {SMALL.map(({ key, url, color, Icon }) => (
                    <a
                        key={key}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`${style.tile} ${style.mp}`}
                        style={{ '--c': color } as React.CSSProperties}
                    >
                        <span className={style.projIcon}>
                            <Icon fontSize="small" />
                        </span>
                        <span>
                            <b>{t(`home.projects.${key}_name`)}</b>
                            <small>{host(url)}</small>
                        </span>
                        <ArrowOutwardIcon fontSize="small" className={style.mpArrow} />
                    </a>
                ))}
            </div>
        </section>
    );
};
