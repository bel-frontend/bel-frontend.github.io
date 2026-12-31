'use client';
import React from 'react';
import Link from 'next/link';
import { useDispatch, useSelector } from 'react-redux';
import {
    Box,
    Button,
    Chip,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    Typography,
} from '@mui/material';
import { useTranslation } from '@/modules/i18next';
import {
    ModerationArticle,
    getModerationArticlesRequest,
    getModerationArticlesSelector,
    setModerationDecisionRequest,
} from '@/modules/admin';
import { BanDialog } from './BanDialog';
import { RejectDialog } from './RejectDialog';

export const ModerationTab = () => {
    const { t }: { t: any } = useTranslation();
    const dispatch = useDispatch();
    const data: { articles: ModerationArticle[] } | undefined = useSelector(
        getModerationArticlesSelector,
    );
    const [rejectTarget, setRejectTarget] =
        React.useState<ModerationArticle | null>(null);
    const [banTarget, setBanTarget] = React.useState<ModerationArticle | null>(null);

    const fetchArticles = React.useCallback(() => {
        dispatch(getModerationArticlesRequest());
    }, [dispatch]);

    React.useEffect(() => {
        fetchArticles();
    }, [fetchArticles]);

    const approve = (id: string) =>
        dispatch(
            setModerationDecisionRequest(
                { id, decision: 'approve' },
                { onSuccess: fetchArticles },
            ),
        );

    const articles = data?.articles || [];

    return (
        <Box>
            <Typography variant="body2" color="text.secondary" mb={2}>
                {t('admin.moderation.hint')}
            </Typography>
            <Box sx={{ overflowX: 'auto' }}>
                <Table size="small" sx={{ minWidth: 720 }}>
                    <TableHead>
                        <TableRow>
                            <TableCell>
                                {t('admin.moderation.article')}
                            </TableCell>
                            <TableCell>
                                {t('admin.moderation.status')}
                            </TableCell>
                            <TableCell>
                                {t('admin.moderation.reason')}
                            </TableCell>
                            <TableCell align="right" />
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {articles.map((article) => {
                            const moderation = article.moderation;
                            return (
                                <TableRow key={article.artickle_id} hover>
                                    <TableCell>
                                        <Link
                                            // blocked article is loaded on client with token
                                            href={`/draft/${article.artickle_id}`}
                                            target="_blank"
                                        >
                                            {article.title}
                                        </Link>
                                        <Typography
                                            variant="caption"
                                            color="text.secondary"
                                            display="block"
                                        >
                                            {article.author}
                                        </Typography>
                                    </TableCell>
                                    <TableCell>
                                        <Box
                                            display="flex"
                                            gap={0.5}
                                            flexWrap="wrap"
                                        >
                                            <Chip
                                                size="small"
                                                color={
                                                    moderation?.status ===
                                                    'pending'
                                                        ? 'warning'
                                                        : 'error'
                                                }
                                                label={t(
                                                    `admin.moderation.status_${
                                                        moderation?.status ||
                                                        'pending'
                                                    }`,
                                                )}
                                            />
                                            {(moderation?.categories || []).map(
                                                (category) => (
                                                    <Chip
                                                        key={category}
                                                        size="small"
                                                        variant="outlined"
                                                        label={t(
                                                            `moderation.categories.${category}`,
                                                        )}
                                                    />
                                                ),
                                            )}
                                        </Box>
                                    </TableCell>
                                    <TableCell sx={{ maxWidth: 320 }}>
                                        <Typography variant="body2">
                                            {moderation?.reason || '—'}
                                        </Typography>
                                    </TableCell>
                                    <TableCell
                                        align="right"
                                        sx={{ whiteSpace: 'nowrap' }}
                                    >
                                        <Button
                                            size="small"
                                            color="success"
                                            onClick={() => approve(article.artickle_id)}
                                        >
                                            {t('admin.moderation.approve')}
                                        </Button>
                                        <Button
                                            size="small"
                                            color="error"
                                            onClick={() => setRejectTarget(article)}
                                        >
                                            {t('admin.moderation.reject')}
                                        </Button>
                                        <Button
                                            size="small"
                                            color="error"
                                            onClick={() => setBanTarget(article)}
                                        >
                                            {t('admin.article.ban_author')}
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                        {!articles.length ? (
                            <TableRow>
                                <TableCell colSpan={4}>
                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                        textAlign="center"
                                        py={2}
                                    >
                                        {t('admin.moderation.empty')}
                                    </Typography>
                                </TableCell>
                            </TableRow>
                        ) : null}
                    </TableBody>
                </Table>
            </Box>

            {rejectTarget ? (
                <RejectDialog
                    articleId={rejectTarget.artickle_id}
                    initialReason={rejectTarget.moderation?.reason}
                    onClose={() => setRejectTarget(null)}
                    onDone={() => {
                        setRejectTarget(null);
                        fetchArticles();
                    }}
                />
            ) : null}
            {banTarget ? (
                <BanDialog
                    userId={banTarget.user_id}
                    initialReason={banTarget.moderation?.reason}
                    onClose={() => setBanTarget(null)}
                    onDone={() => {
                        setBanTarget(null);
                        fetchArticles();
                    }}
                />
            ) : null}
        </Box>
    );
};
