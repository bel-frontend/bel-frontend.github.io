'use client';
import React from 'react';
import { useTranslation } from '@/modules/i18next';
import { PixelIcon } from './PixelIcon';
import type { PixelIconName } from './icons';
import r from './retro.module.scss';

export interface WinProps {
    title: React.ReactNode;
    icon?: PixelIconName;
    children?: React.ReactNode;
    id?: string;
    className?: string;
    bodyClassName?: string;
    /** sunken — белая «паперка», face — шэры фон дыялога */
    body?: 'sunken' | 'face';
    /** Неактыўнае акно мае шэры загаловак */
    active?: boolean;
    /** Кнопка «_» згортвае акно да загалоўка */
    collapsible?: boolean;
    menubar?: React.ReactNode;
    toolbar?: React.ReactNode;
    status?: React.ReactNode[];
    as?: 'section' | 'aside' | 'div' | 'article';
    titleAs?: 'h1' | 'h2' | 'div';
}

export const Win = ({
    title,
    icon,
    children,
    id,
    className = '',
    bodyClassName = '',
    body = 'sunken',
    active = true,
    collapsible = false,
    menubar,
    toolbar,
    status,
    as: Tag = 'section',
    titleAs: TitleTag = 'h2',
}: WinProps) => {
    const { t } = useTranslation();
    const titleId = React.useId();
    const bodyId = React.useId();
    const [collapsed, setCollapsed] = React.useState(false);

    return (
        <Tag
            id={id}
            className={`${r.win} ${active ? r.active : ''} ${className}`}
            aria-labelledby={Tag === 'div' ? undefined : titleId}
        >
            <div className={r.title}>
                {icon ? <PixelIcon name={icon} /> : null}
                <TitleTag id={titleId} className={r.titleText}>
                    {title}
                </TitleTag>
                {collapsible ? (
                    <div className={r.titleBtns}>
                        <button
                            type="button"
                            aria-label={t(collapsed ? 'retro.expand' : 'retro.collapse')}
                            aria-expanded={!collapsed}
                            aria-controls={bodyId}
                            onClick={() => setCollapsed((value) => !value)}
                        >
                            {collapsed ? '□' : '_'}
                        </button>
                    </div>
                ) : null}
            </div>
            <div id={bodyId} className={r.content} hidden={collapsed}>
                {menubar ? <div className={r.menubar}>{menubar}</div> : null}
                {toolbar ? <div className={r.toolbar}>{toolbar}</div> : null}
                <div className={`${r.body} ${body === 'sunken' ? r.sunken : ''} ${bodyClassName}`}>
                    {children}
                </div>
                {status?.length ? (
                    <div className={r.status}>
                        {status.map((item, index) => (
                            <span key={index}>{item}</span>
                        ))}
                    </div>
                ) : null}
            </div>
        </Tag>
    );
};
