import React from 'react';
import { PIXEL_ICONS, PIXEL_PALETTE, PixelIconName } from './icons';

type IconPaths = { fill: string; d: string }[];

const cache = new Map<PixelIconName, IconPaths>();

/** Адзін <path> на колер: значна менш вузлоў, чым <rect> на кожны піксель */
const pathsFor = (name: PixelIconName): IconPaths => {
    const cached = cache.get(name);
    if (cached) {
        return cached;
    }
    const byColor: Record<string, string> = {};
    PIXEL_ICONS[name].forEach((row, y) => {
        row.split('').forEach((ch, x) => {
            if (PIXEL_PALETTE[ch]) {
                byColor[ch] = `${byColor[ch] || ''}M${x} ${y + 1}h1v1h-1z`;
            }
        });
    });
    const paths = Object.entries(byColor).map(([ch, d]) => ({ fill: PIXEL_PALETTE[ch], d }));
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
