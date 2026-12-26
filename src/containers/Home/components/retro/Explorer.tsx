'use client';
import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { TagCloudItem } from '@/modules/artickles/types/article';
import { useTranslation } from '@/modules/i18next';
import { PixelIcon, Win, retro as r } from '@/components/Retro';
import { SiteTree } from '@/components/SiteTree';
import { SITE_TREE, SiteNode } from '@/constants/siteTree';

import style from './home.module.scss';

const TREE_TAGS = 12;
const TREE_OPEN = ['root', 'articles'];

interface ExplorerProps {
    tags: TagCloudItem[];
    total: number;
    shown: number;
    lastDate?: string | null;
    searchText?: string;
    tagFilter?: string;
    children: React.ReactNode;
}

export const tagHref = (tag: string) =>
    `/?tags=${encodeURIComponent(tag)}#articles`;

/** Галоўнае акно: «C:\BEL-GEEK\Артыкулы» з дрэвам тэм, пошукам і спісам артыкулаў */
export const Explorer = ({
    tags,
    total,
    shown,
    lastDate,
    searchText,
    tagFilter,
    children,
}: ExplorerProps) => {
    const { t } = useTranslation();
    const router = useRouter();
    const [query, setQuery] = React.useState(searchText || '');
    // Дрэва: Bel-Geek → Артыкулы з тэмамі + усе раздзелы сайта з укладкамі (SITE_TREE)
    const treeNodes = React.useMemo<SiteNode[]>(() => {
        const treeTags = [...tags]
            .sort((a, b) => b.count - a.count)
            .slice(0, TREE_TAGS);
        return [
            {
                id: 'root',
                href: '/',
                label: 'Bel-Geek',
                icon: 'computer',
                isActive: () => false,
                children: [
                    {
                        id: 'articles',
                        href: '/#articles',
                        labelKey: 'nav.articles',
                        icon: 'folder',
                        count: total,
                        isActive: () => !tagFilter && !searchText,
                        children: treeTags.map(({ tag, count }) => ({
                            id: `tag-${tag}`,
                            href: tagHref(tag),
                            label: `#${tag}`,
                            icon: 'folder',
                            count,
                            isActive: () => tag === tagFilter,
                        })),
                    },
                    // «Галоўная» — гэта сам корань дрэва
                    ...SITE_TREE.filter((node) => node.href !== '/'),
                ],
            },
        ];
    }, [tags, total, tagFilter, searchText]);

    React.useEffect(() => setQuery(searchText || ''), [searchText]);

    const leaf = searchText
        ? `${t('nav.search')} «${searchText}»`
        : tagFilter
        ? `#${tagFilter}`
        : t('retro.all');

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        const text = query.trim();
        router.push(
            text
                ? `/?searchText=${encodeURIComponent(text)}#articles`
                : '/#articles',
        );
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
                    <button
                        type="button"
                        className={`${r.btn} ${r.btnSmall} ${style.retroOnly}`}
                        onClick={() => router.back()}
                    >
                        ← {t('retro.back')}
                    </button>
                    <Link
                        className={`${r.btn} ${r.btnSmall} ${style.retroOnly}`}
                        href="/"
                    >
                        ↑ {t('retro.up')}
                    </Link>
                    <span
                        className={`${r.sep} ${style.hideM} ${style.retroOnly}`}
                        aria-hidden="true"
                    />
                    <div className={`${style.address} ${style.retroOnly}`}>
                        <span className={style.hideM}>
                            {t('retro.address')}
                        </span>
                        <div className={`${r.sunken} ${style.addressField}`}>
                            <PixelIcon name="folder" />
                            <span>
                                C:\BEL-GEEK\{t('nav.articles')}\{leaf}
                            </span>
                        </div>
                    </div>
                    <form
                        className={style.search}
                        role="search"
                        onSubmit={submit}
                    >
                        <input
                            className={r.input}
                            type="search"
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            placeholder={t('nav.search_placeholder')}
                            aria-label={t('nav.search')}
                        />
                        <button
                            type="submit"
                            className={`${r.btn} ${r.btnDefault} ${r.btnSmall}`}
                        >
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
            <nav
                className={`${r.sunken} ${style.tree} ${style.retroOnly}`}
                aria-label={t('retro.tree')}
            >
                <SiteTree
                    nodes={treeNodes}
                    variant="tree"
                    defaultOpen={TREE_OPEN}
                />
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
