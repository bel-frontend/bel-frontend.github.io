'use client';
import React from 'react';

import { useTranslation } from '@/modules/i18next';
import { Win } from '@/components/Retro';
import {
    closeApp,
    findApp,
    focusApp,
    minimizeApp,
    useApps,
} from '@/modules/apps';

import { APP_COMPONENTS } from './registry';
import style from './style.module.scss';

/** Плывучае акно праграмы: перацягваецца за загаловак (на кампутары) */
const FloatingWindow = ({
    hidden,
    layer,
    onFocus,
    children,
}: {
    hidden: boolean;
    /** Парадак акна: вышэй — бліжэй; новыя вокны крыху зрушаныя, каб не ляжалі адно на адным */
    layer: number;
    onFocus: () => void;
    children: React.ReactNode;
}) => {
    const ref = React.useRef<HTMLDivElement>(null);
    const [pos, setPos] = React.useState<{ x: number; y: number } | null>(null);

    const onPointerDown = (event: React.PointerEvent) => {
        onFocus();
        const target = event.target as HTMLElement;
        if (
            event.button !== 0 ||
            event.pointerType === 'touch' ||
            !target.closest('[data-win-title]') ||
            target.closest('button')
        ) {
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
            const x = Math.min(
                window.innerWidth - 80,
                Math.max(-rect.width + 80, move.clientX - dx),
            );
            const y = Math.min(
                window.innerHeight - 60,
                Math.max(0, move.clientY - dy),
            );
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
            style={
                {
                    zIndex: 1150 + layer,
                    ...(pos
                        ? { left: pos.x, top: pos.y }
                        : { '--shift': `${(layer % 5) * 28}px` }),
                } as React.CSSProperties
            }
            hidden={hidden}
            onPointerDown={onPointerDown}
        >
            {children}
        </div>
    );
};

/** Усе адкрытыя праграмы з рэестра APPS. Рэндэрыцца ў раскладцы над старонкай */
export const AppsHost = () => {
    const { t } = useTranslation();
    const { states, order } = useApps();

    return (
        <>
            {order.map((id, index) => {
                const app = findApp(id);
                const Component = APP_COMPONENTS[id];
                return (
                    <FloatingWindow
                        key={id}
                        hidden={states[id] === 'minimized'}
                        layer={index}
                        onFocus={() => focusApp(id)}
                    >
                        <Win
                            as="section"
                            icon={app.icon}
                            title={t(app.titleKey)}
                            body="face"
                            onMinimize={() => minimizeApp(id)}
                            onClose={() => closeApp(id)}
                        >
                            <Component />
                        </Win>
                    </FloatingWindow>
                );
            })}
        </>
    );
};
