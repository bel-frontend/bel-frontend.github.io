import React from 'react';
import { PIXEL_ICONS, PIXEL_PALETTE, PixelIconName } from './icons';

type IconPaths = { fill: string; d: string }[];

const EDGE = 'edge';

const cache = new Map<PixelIconName, IconPaths>();

/** Адзін <path> на колер: значна менш вузлоў, чым <rect> на кожны піксель */
const pathsFor = (name: PixelIconName): IconPaths => {
    const cached = cache.get(name);
    if (cached) {
        return cached;
    }
    const rows = PIXEL_ICONS[name];
    const filled = (x: number, y: number) => Boolean(PIXEL_PALETTE[rows[y]?.[x] ?? ' ']);
    const byColor: Record<string, string> = {};
    rows.forEach((row, y) => {
        row.split('').forEach((ch, x) => {
            if (!PIXEL_PALETTE[ch]) {
                return;
            }
            // чорны контур па краі значка — асобны колер, каб на цёмным фоне ён быў светлым
            const key =
                ch === 'k' && !(filled(x - 1, y) && filled(x + 1, y) && filled(x, y - 1) && filled(x, y + 1))
                    ? EDGE
                    : ch;
            byColor[key] = `${byColor[key] || ''}M${x} ${y + 1}h1v1h-1z`;
        });
    });
    const paths = Object.entries(byColor).map(([key, d]) => ({
        fill: key === EDGE ? 'var(--px-edge, #000)' : PIXEL_PALETTE[key],
        d,
    }));
    cache.set(name, paths);
    return paths;
};

export const PixelIcon = ({
    name,
    size = 16,
    className,
}: {
    name: PixelIconName;
    size?: number;
    className?: string;
}) => (
    <svg
        className={className}
        width={size}
        height={size}
        viewBox="0 0 16 16"
        shapeRendering="crispEdges"
        aria-hidden="true"
        focusable="false"
        style={{ flexShrink: 0 }}
    >
        {pathsFor(name).map(({ fill, d }) => (
            <path key={fill} fill={fill} d={d} />
        ))}
    </svg>
);
