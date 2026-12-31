'use client';
import React from 'react';
import { Box, ButtonBase, TextField, Typography } from '@mui/material';

import { useTranslation } from '@/modules/i18next';
import type { GameCover } from '@/modules/games/api';

import { ImageUploadButton } from './ImageUploadButton';

const FRAME = {
    display: 'block',
    width: '100%',
    aspectRatio: '16 / 10',
    objectFit: 'cover',
} as const;

interface Props {
    value: string;
    /** Скрыншоты, якія знайшла «Праверыць» */
    covers: GameCover[];
    onChange: (url: string) => void;
    onError: (message: string) => void;
}

/** Вокладка: адрас, загрузка файла або скрыншот на выбар; выбраная выява адразу відаць */
export const GameCoverField = ({ value, covers, onChange, onError }: Props) => {
    const { t }: { t: any } = useTranslation();
    // выбраны скрыншот і так падсвечаны ў спісе
    const isCandidate = covers.some(({ url }) => url === value);

    return (
        <Box display="grid" gap={1}>
            <Box display="flex" gap={1}>
                <TextField
                    size="small"
                    label={t('admin.games.cover')}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    sx={{ flex: 1 }}
                />
                <ImageUploadButton
                    label={t('admin.games.upload')}
                    onUploaded={onChange}
                    onError={onError}
                />
            </Box>
            {value && !isCandidate ? (
                <Box sx={{ width: 200 }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={value} alt="" style={FRAME} />
                </Box>
            ) : null}
            {covers.length ? (
                <>
                    <Typography variant="body2" color="text.secondary">
                        {t('admin.games.covers_hint')}
                    </Typography>
                    <Box
                        display="grid"
                        gap={1}
                        gridTemplateColumns="repeat(auto-fill, minmax(140px, 1fr))"
                    >
                        {covers.map(({ url, thumb }, index) => (
                            <ButtonBase
                                key={url}
                                onClick={() => onChange(url)}
                                aria-pressed={url === value}
                                aria-label={t('admin.games.cover_pick', {
                                    number: index + 1,
                                })}
                                sx={{
                                    outline: url === value ? '3px solid' : 0,
                                    outlineColor: 'primary.main',
                                }}
                            >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    src={thumb}
                                    alt=""
                                    loading="lazy"
                                    style={FRAME}
                                />
                            </ButtonBase>
                        ))}
                    </Box>
                </>
            ) : null}
        </Box>
    );
};
