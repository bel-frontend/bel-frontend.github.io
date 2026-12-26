'use client';
import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { SiteNode, isNodeActive } from '@/constants/siteTree';
import { useTranslation } from '@/modules/i18next';
import { PixelIcon } from '@/components/Retro';
import { openApp } from '@/modules/apps';

import style from './style.module.scss';

interface SiteTreeProps {
    nodes: SiteNode[];
    /** tree — дрэва правадыра з [+]/[−], menu — пункты «Пуску» з ▸/▾ справа */
    variant: 'tree' | 'menu';
    /** Што раскрыць адразу (акрамя раздзела бягучай старонкі — ён раскрываецца сам) */
    defaultOpen?: string[];
    /** Бягучы query (?category=…), каб падсвяціць укладку. Бяром ад бацькі, без useSearchParams */
    search?: string;
    iconSize?: number;
    /** Памер значкоў укладак (па змаўчанні — як у раздзелаў) */
    childIconSize?: number;
    /** Дадатковы клас спасылкі (напрыклад, пункт «Пуску») */
    linkClassName?: string;
    /** Выклікаецца пры пераходзе па ўнутранай спасылцы (закрыць меню, спытаць пра незахаванае) */
    onNavigate?: (event: React.MouseEvent<HTMLAnchorElement>) => void;
    /** Пасля адкрыцця праграмы (закрыць меню) */
    onAction?: () => void;
    /** Акардэон: адкрыццё групы згортвае суседнія (у «Пуску», каб меню змяшчалася на экране) */
    accordion?: boolean;
}

const collectActive = (
    nodes: SiteNode[],
    pathname: string,
    search: string,
): string[] =>
    nodes.flatMap((node) =>
        node.children?.length && isNodeActive(node, pathname, search)
            ? [node.id, ...collectActive(node.children, pathname, search)]
            : [],
    );

/** Дрэва раздзелаў сайта з укладкамі. Даныя — `SITE_TREE` (src/constants/siteTree.ts) */
export const SiteTree = ({
    nodes,
    variant,
    defaultOpen = [],
    search = '',
    iconSize = 16,
    childIconSize = iconSize,
    linkClassName,
    onNavigate,
    accordion = false,
    onAction,
}: SiteTreeProps) => {
    const { t } = useTranslation();
    const pathname = usePathname() ?? '/';
    const [open, setOpen] = React.useState<Set<string>>(
        () =>
            new Set([
                ...defaultOpen,
                ...collectActive(nodes, pathname, search),
            ]),
    );

    const toggle = (id: string, siblings: SiteNode[]) =>
        setOpen((prev) => {
            const next = new Set(prev);
            if (next.has(id)) {
                next.delete(id);
                return next;
            }
            if (accordion) {
                siblings.forEach((node) => next.delete(node.id));
            }
            next.add(id);
            return next;
        });

    const renderLink = (
        node: SiteNode,
        label: string,
        size: number,
        siblings: SiteNode[],
    ) => {
        const current =
            !node.external &&
            isNodeActive(node, pathname, search) &&
            !node.children?.some((child) =>
                isNodeActive(child, pathname, search),
            );
        const className = [style.link, linkClassName].filter(Boolean).join(' ');
        const content = (
            <>
                <PixelIcon name={node.icon} size={size} />
                <span className={style.label}>{label}</span>
                {node.count !== undefined ? (
                    <small className={style.count}>{node.count}</small>
                ) : null}
                {node.external ? (
                    <span className={style.out} aria-hidden="true">
                        ↗
                    </span>
                ) : null}
            </>
        );

        if (node.app) {
            const app = node.app;
            return (
                <button
                    type="button"
                    className={className}
                    onClick={() => {
                        openApp(app);
                        onAction?.();
                    }}
                >
                    {content}
                </button>
            );
        }
        if (!node.href) {
            // група без уласнай старонкі: назва толькі раскрывае ўкладкі
            return (
                <button
                    type="button"
                    className={className}
                    aria-expanded={open.has(node.id)}
                    onClick={() => toggle(node.id, siblings)}
                >
                    {content}
                </button>
            );
        }
        if (node.external) {
            return (
                <a
                    className={className}
                    href={node.href}
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    {content}
                </a>
            );
        }
        if (node.native) {
            return (
                <a className={className} href={node.href} onClick={onNavigate}>
                    {content}
                </a>
            );
        }
        return (
            <Link
                className={className}
                href={node.href}
                aria-current={current ? 'page' : undefined}
                onClick={onNavigate}
            >
                {content}
            </Link>
        );
    };

    const renderNodes = (list: SiteNode[], level: number): React.ReactNode =>
        list.map((node) => {
            const label = node.labelKey ? t(node.labelKey) : node.label ?? '';
            const hasChildren = Boolean(node.children?.length);
            const expanded = hasChildren && open.has(node.id);
            const groupId = `site-tree-${variant}-${node.id.replace(
                /[^a-z0-9-]/gi,
                '',
            )}`;

            return (
                <li key={node.id}>
                    <div className={style.row}>
                        {hasChildren ? (
                            <button
                                type="button"
                                className={style.toggle}
                                aria-expanded={expanded}
                                aria-controls={groupId}
                                aria-label={`${
                                    expanded
                                        ? t('retro.tree_close')
                                        : t('retro.tree_open')
                                }: ${label}`}
                                onClick={() => toggle(node.id, list)}
                            >
                                <span aria-hidden="true">
                                    {variant === 'tree'
                                        ? expanded
                                            ? '−'
                                            : '+'
                                        : expanded
                                        ? '▾'
                                        : '▸'}
                                </span>
                            </button>
                        ) : (
                            <span className={style.spacer} aria-hidden="true" />
                        )}
                        {renderLink(
                            node,
                            label,
                            level === 0 ? iconSize : childIconSize,
                            list,
                        )}
                    </div>
                    {expanded ? (
                        <ul id={groupId} className={style.group}>
                            {renderNodes(node.children!, level + 1)}
                        </ul>
                    ) : null}
                </li>
            );
        });

    return (
        <ul className={`${style.root} ${style[variant]}`}>
            {renderNodes(nodes, 0)}
        </ul>
    );
};
