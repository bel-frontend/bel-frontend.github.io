'use client';
import React from 'react';

import { useTranslation } from '@/modules/i18next';
import { Win } from '@/components/Retro';
import { closeApp, minimizeApp, useApps } from '@/modules/apps';

import { Minesweeper } from './Minesweeper';
import style from './style.module.scss';

/** Плывучае акно праграмы: перацягваецца за загаловак (на кампутары) */
const FloatingWindow = ({ hidden, children }: { hidden: boolean; children: React.ReactNode }) => {
    const ref = React.useRef<HTMLDivElement>(null);
    const [pos, setPos] = React.useState<{ x: number; y: number } | null>(null);

    const onPointerDown = (event: React.PointerEvent) => {
        const target = event.target as HTMLElement;
        if (event.button !== 0 || event.pointerType === 'touch' || !target.closest('[data-win-title]') || target.closest('button')) {
            return;
        }
        const rect = ref.current?.getBoundingClientRect();
        if (!rect) {
            return;
        }
        event.preventDefault();
        const dx = event.clientX - rect.left;
        const dy = event.clientY - rect.top;
        const onMove = (move: PointerEvent) => {
            const x = Math.min(window.innerWidth - 80, Math.max(-rect.width + 80, move.clientX - dx));
            const y = Math.min(window.innerHeight - 60, Math.max(0, move.clientY - dy));
            setPos({ x, y });
        };
        const onUp = () => {
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
        };
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
    };

    return (
        <div
            ref={ref}
            className={`${style.floating} ${pos ? style.moved : ''}`}
            style={pos ? { left: pos.x, top: pos.y } : undefined}
            hidden={hidden}
            onPointerDown={onPointerDown}
        >
            {children}
        </div>
    );
};

/** Усе адкрытыя праграмы (зараз — «Сапёр»). Рэндэрыцца ў раскладцы над старонкай */
export const AppsHost = () => {
    const { t } = useTranslation();
    const apps = useApps();

    if (!apps.saper) {
        return null;
    }

    return (
        <FloatingWindow hidden={apps.saper === 'minimized'}>
            <Win
                as="section"
                icon="mine"
                title={t('retro.saper_title')}
                body="face"
                onMinimize={() => minimizeApp('saper')}
                onClose={() => closeApp('saper')}
            >
                <Minesweeper />
            </Win>
        </FloatingWindow>
    );
};
