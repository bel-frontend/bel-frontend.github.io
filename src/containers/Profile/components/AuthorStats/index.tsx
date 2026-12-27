'use client';
/**
 * Укладка «Статыстыка»: разам і па кожным артыкуле — прагляды, лайкі, каментары (USR-6).
 * Даныя — GET /me/author-stats (bf_backend authors AUT-7).
 */
import React from 'react';
import Link from 'next/link';
import { useDispatch, useSelector } from 'react-redux';
import {
    Box,
    Chip,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    TableSortLabel,
    Typography,
} from '@mui/material';
import { useTranslation } from '@/modules/i18next';
import {
    AuthorStats as Stats,
    AuthorStatsArticle,
    getMyAuthorStatsRequest,
    getMyAuthorStatsSelector,
} from '@/modules/authors';
import { Card } from '@/components';
import type { CabinetTabProps } from '../../tabs';

type SortKey = 'views' | 'likes' | 'comments' | 'updated_at';

const TILES: { key: keyof Stats['totals']; labelKey: string }[] = [
    { key: 'views', labelKey: 'cabinet.stats.views' },
    { key: 'likes', labelKey: 'cabinet.stats.likes' },
    { key: 'comments', labelKey: 'cabinet.stats.comments' },
    { key: 'published', labelKey: 'cabinet.status.published' },
    { key: 'drafts', labelKey: 'cabinet.status.draft' },
];

const COLUMNS: { key: SortKey; labelKey: string }[] = [
    { key: 'views', labelKey: 'cabinet.stats.views' },
    { key: 'likes', labelKey: 'cabinet.stats.likes' },
    { key: 'comments', labelKey: 'cabinet.stats.comments' },
];

const compare = (key: SortKey) => (a: AuthorStatsArticle, b: AuthorStatsArticle) =>
    key === 'updated_at' ? String(b.updated_at ?? '').localeCompare(String(a.updated_at ?? '')) : b[key] - a[key];

export const AuthorStats = (_props: CabinetTabProps) => {
    const { t } = useTranslation();
    const dispatch = useDispatch();
    const stats: Stats | undefined = useSelector(getMyAuthorStatsSelector);
    const [sort, setSort] = React.useState<SortKey>('views');

    React.useEffect(() => {
        dispatch(getMyAuthorStatsRequest());
    }, [dispatch]);

    if (!stats?.totals) {
        return <Typography color="text.secondary">{t('profile.loading')}</Typography>;
    }

    const rows = [...stats.articles].sort(compare(sort));

    return (
        <Box sx={{ display: 'grid', gap: 3 }}>
            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: `repeat(${TILES.length}, 1fr)` },
                    gap: 2,
                }}
            >
                {TILES.map((tile) => (
                    <Card key={tile.key}>
                        <Typography variant="caption">{t(tile.labelKey)}</Typography>
                        <Typography variant="h5" component="p">
                            {stats.totals[tile.key].toLocaleString('be-BY')}
                        </Typography>
                    </Card>
                ))}
            </Box>

            {rows.length ? (
                <Box sx={{ maxWidth: '100%', overflowX: 'auto' }}>
                    <Table size="small" sx={{ minWidth: 560 }}>
                        <TableHead>
                            <TableRow>
                                <TableCell>{t('cabinet.stats.article')}</TableCell>
                                {COLUMNS.map((column) => (
                                    <TableCell key={column.key} align="right">
                                        <TableSortLabel
                                            active={sort === column.key}
                                            direction="desc"
                                            onClick={() => setSort(column.key)}
                                        >
                                            {t(column.labelKey)}
                                        </TableSortLabel>
                                    </TableCell>
                                ))}
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {rows.map((article) => (
                                <TableRow key={article.id} hover>
                                    <TableCell>
                                        <Link
                                            href={
                                                article.status === 'published'
                                                    ? `/article/${article.id}`
                                                    : `/draft/${article.id}`
                                            }
                                        >
                                            {article.title}
                                        </Link>{' '}
                                        {article.status !== 'published' ? (
                                            <Chip size="small" label={t(`cabinet.status.${article.status}`)} />
                                        ) : null}
                                    </TableCell>
                                    {COLUMNS.map((column) => (
                                        <TableCell key={column.key} align="right">
                                            {article[column.key]}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </Box>
            ) : (
                <Typography color="text.secondary">{t('cabinet.articles.empty')}</Typography>
            )}
            <Typography variant="caption">{t('cabinet.stats.views_note')}</Typography>
        </Box>
    );
};
