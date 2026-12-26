'use client';
import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { TagCloudItem } from '@/modules/artickles/types/article';
import { useTranslation } from '@/modules/i18next';
import { PixelIcon, Win, retro as r } from '@/components/Retro';

import style from './home.module.scss';

const TREE_TAGS = 12;

interface ExplorerProps {
    tags: TagCloudItem[];
    total: number;
    shown: number;
    lastDate?: string | null;
    searchText?: string;
    tagFilter?: string;
    children: React.ReactNode;
}

export const tagHref = (tag: string) => `/?tags=${encodeURIComponent(tag)}#articles`;

/** Галоўнае акно: «C:\BEL-GEEK\Артыкулы» з дрэвам тэм, пошукам і спісам артыкулаў */
export const Explorer = ({ tags, total, shown, lastDate, searchText, tagFilter, children }: ExplorerProps) => {
    const { t } = useTranslation();
    const router = useRouter();
    const [query, setQuery] = React.useState(searchText || '');
    const treeTags = [...tags].sort((a, b) => b.count - a.count).slice(0, TREE_TAGS);

    React.useEffect(() => setQuery(searchText || ''), [searchText]);

    const leaf = searchText
        ? `${t('nav.search')} «${searchText}»`
        : tagFilter
          ? `#${tagFilter}`
          : t('retro.all');

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        const text = query.trim();
        router.push(text ? `/?searchText=${encodeURIComponent(text)}#articles` : '/#articles');
    };

    return (
        <Win
            page
            id="articles"
            className={style.explorer}
            icon="computer"
            title={`C:\\BEL-GEEK\\${t('nav.articles')}`}
            menubar={
                <>
                    <Link href="/">{t('nav.articles')}</Link>
                    <Link href="/lessons">{t('nav.lessons')}</Link>
                    <Link href="/#projects">{t('nav.projects')}</Link>
                    <Link href="/news">{t('nav.news')}</Link>
                    <Link href="/media">{t('nav.media')}</Link>
                    <Link href="/contacts">{t('nav.contacts')}</Link>
                </>
            }
            toolbar={
                <>
                    <button type="button" className={`${r.btn} ${r.btnSmall} ${style.retroOnly}`} onClick={() => router.back()}>
                        ← {t('retro.back')}
                    </button>
                    <Link className={`${r.btn} ${r.btnSmall} ${style.retroOnly}`} href="/">
                        ↑ {t('retro.up')}
                    </Link>
                    <span className={`${r.sep} ${style.hideM} ${style.retroOnly}`} aria-hidden="true" />
                    <div className={`${style.address} ${style.retroOnly}`}>
                        <span className={style.hideM}>{t('retro.address')}</span>
                        <div className={`${r.sunken} ${style.addressField}`}>
                            <PixelIcon name="folder" />
                            <span>
                                C:\BEL-GEEK\{t('nav.articles')}\{leaf}
                            </span>
                        </div>
                    </div>
                    <form className={style.search} role="search" onSubmit={submit}>
                        <input
                            className={r.input}
                            type="search"
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            placeholder={t('nav.search_placeholder')}
                            aria-label={t('nav.search')}
                        />
                        <button type="submit" className={`${r.btn} ${r.btnDefault} ${r.btnSmall}`}>
                            {t('nav.search')}
                        </button>
                    </form>
                </>
            }
            body="face"
            bodyClassName={style.explorerBody}
            status={[
                t('retro.objects', { count: total, shown }),
                lastDate ? t('retro.last', { date: lastDate }) : null,
                `🌐 ${t('retro.internet')}`,
            ].filter(Boolean)}
        >
            <nav className={`${r.sunken} ${style.tree} ${style.retroOnly}`} aria-label={t('retro.tree')}>
                <ul>
                    <li>
                        <Link href="/">
                            <PixelIcon name="computer" />
                            Bel-Geek
                        </Link>
                        <ul>
                            <li>
                                <Link href="/#articles" aria-current={!tagFilter && !searchText ? 'page' : undefined}>
                                    <PixelIcon name="folder" />
                                    {t('nav.articles')} <small>{total}</small>
                                </Link>
                                <ul>
                                    {treeTags.map(({ tag, count }) => (
                                        <li key={tag}>
                                            <Link
                                                href={tagHref(tag)}
                                                aria-current={tag === tagFilter ? 'page' : undefined}
                                            >
                                                <PixelIcon name="folder" />#{tag} <small>{count}</small>
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </li>
                            <li>
                                <Link href="/lessons">
                                    <PixelIcon name="cap" />
                                    {t('nav.lessons')}
                                </Link>
                            </li>
                            <li>
                                <Link href="/#projects">
                                    <PixelIcon name="folder" />
                                    {t('nav.projects')}
                                </Link>
                            </li>
                            <li>
                                <Link href="/news">
                                    <PixelIcon name="news" />
                                    {t('nav.news')}
                                </Link>
                            </li>
                            <li>
                                <Link href="/media">
                                    <PixelIcon name="video" />
                                    {t('nav.media')}
                                </Link>
                            </li>
                            <li>
                                <Link href="/games">
                                    <PixelIcon name="gamepad" />
                                    {t('nav.games')}
                                </Link>
                            </li>
                        </ul>
                    </li>
                </ul>
            </nav>
            <div className={`${r.sunken} ${style.pane}`}>{children}</div>
        </Win>
    );
};

/** Заголовак раздзела ўнутры акна (ключы i18n: галоўная — серверны кампанент) */
export const ViewHead = ({
    id,
    title,
    titleOptions,
    aside,
}: {
    id?: string;
    title: string;
    titleOptions?: Record<string, unknown>;
    aside?: string;
}) => {
    const { t } = useTranslation();
    return (
        <div id={id} className={style.viewHead}>
            <h2>{t(title, titleOptions)}</h2>
            {aside ? <small>{t(aside)}</small> : null}
        </div>
    );
};

export const EmptyNote = ({ text }: { text: string }) => {
    const { t } = useTranslation();
    return <p className={style.empty}>{t(text)}</p>;
};
