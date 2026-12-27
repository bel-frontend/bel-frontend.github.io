'use client';
/**
 * Укладка «Артыкулы»: свае артыкулы са статусамі (апублікаваны / чарнавік / заблакаваны + прычына)
 * і дзеяннямі (рэдагаваць, апублікаваць / зняць, выдаліць) — USR-4.
 * Адмін дадаткова бачыць фільтр «Чарнавікі ўсіх аўтараў».
 */
import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import {
    Alert,
    Box,
    Button,
    Chip,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableRow,
    Typography,
} from '@mui/material';
import i18next, { useTranslation } from '@/modules/i18next';
import {
    deleteArticleRequest,
    getMyArticklesSelector,
    getMyArticlesRequest,
    getUnactiveArticklesRequest,
    getUnactiveArticklesSelector,
    updateArtickleRequest,
} from '@/modules/artickles';
import { ArticleInterface } from '@/modules/artickles/types/article';
import { getCurrentUserSelector } from '@/modules/auth';
import { UserInterface } from '@/modules/auth/types/user';
import { checkPermission } from '@/utils/permissions';
import { USER_ROLES } from '@/constants/users';
import {
    CabinetArticleStatus,
    getMyAuthorProfileRequest,
    getMyAuthorProfileSelector,
} from '@/modules/authors';
import type { CabinetTabProps } from '../../tabs';

type Filter = 'all' | CabinetArticleStatus | 'all_drafts';

const FILTERS: { id: Filter; labelKey: string; adminOnly?: boolean }[] = [
    { id: 'all', labelKey: 'cabinet.articles.filter_all' },
    { id: 'published', labelKey: 'cabinet.status.published' },
    { id: 'draft', labelKey: 'cabinet.status.draft' },
    { id: 'blocked', labelKey: 'cabinet.status.blocked' },
    { id: 'all_drafts', labelKey: 'profile.drafts_all_authors', adminOnly: true },
];

const STATUS_COLOR: Record<CabinetArticleStatus, 'success' | 'warning' | 'error'> = {
    published: 'success',
    draft: 'warning',
    blocked: 'error',
};

export const statusOf = (article: ArticleInterface): CabinetArticleStatus =>
    article.meta?.isBlocked ? 'blocked' : article.meta?.isActive ? 'published' : 'draft';

export const MyArtickles = ({ openTab }: CabinetTabProps) => {
    const { t } = useTranslation();
    const router = useRouter();
    const dispatch = useDispatch();
    const [filter, setFilter] = React.useState<Filter>('all');
    const [busyId, setBusyId] = React.useState<string | null>(null);

    const currentUser: UserInterface = useSelector(getCurrentUserSelector);
    const isAdmin = checkPermission(currentUser, [USER_ROLES.ADMIN, USER_ROLES.SUPERADMIN]);

    const { articles: mine = [] }: { articles?: ArticleInterface[] } = useSelector(getMyArticklesSelector) ?? {};
    const { articles: allDrafts = [] }: { articles?: ArticleInterface[] } =
        useSelector(getUnactiveArticklesSelector) ?? {};
    const profileState: { profile?: unknown } | undefined = useSelector(getMyAuthorProfileSelector);

    const refresh = React.useCallback(() => {
        const lang = i18next.language;
        dispatch(getMyArticlesRequest({ lang }));
        if (isAdmin) dispatch(getUnactiveArticklesRequest({ lang }));
    }, [dispatch, isAdmin]);

    React.useEffect(() => {
        refresh();
        dispatch(getMyAuthorProfileRequest());
    }, [refresh, dispatch]);

    const rows =
        filter === 'all_drafts'
            ? allDrafts
            : filter === 'all'
              ? mine
              : mine.filter((article) => statusOf(article) === filter);

    const done = () => {
        setBusyId(null);
        refresh();
        return true;
    };

    const togglePublish = (article: ArticleInterface) => {
        const { meta, content, id } = article;
        setBusyId(id);
        dispatch(
            updateArtickleRequest(
                {
                    id,
                    title: meta.title,
                    description: meta.description || '',
                    dateArticle: meta.dateArticle,
                    author: meta.author || '',
                    tags: meta.tags || [],
                    lang: meta.lang,
                    content,
                    isPinned: Boolean(meta.isPinned),
                    isActive: !meta.isActive,
                    isAdd: false,
                },
                { onSuccess: done, onFailure: done },
            ),
        );
    };

    const remove = (article: ArticleInterface) => {
        if (!window.confirm(t('cabinet.articles.delete_confirm', { title: article.meta?.title }))) return;
        setBusyId(article.id);
        dispatch(deleteArticleRequest({ id: article.id }, { onSuccess: done, onFailure: done }));
    };

    return (
        <Stack spacing={2}>
            {profileState && !profileState.profile ? (
                <Alert
                    severity="info"
                    action={
                        <Button size="small" onClick={() => openTab('author')}>
                            {t('cabinet.articles.fill_profile_button')}
                        </Button>
                    }
                >
                    {t('cabinet.articles.fill_profile')}
                </Alert>
            ) : null}

            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap alignItems="center">
                {FILTERS.filter((item) => !item.adminOnly || isAdmin).map((item) => (
                    <Chip
                        key={item.id}
                        label={t(item.labelKey)}
                        color={filter === item.id ? 'primary' : 'default'}
                        onClick={() => setFilter(item.id)}
                    />
                ))}
                <Box sx={{ flex: 1 }} />
                <Button variant="contained" onClick={() => router.push('/editor/add')}>
                    ✎ {t('cabinet.articles.new')}
                </Button>
            </Stack>

            {rows.length ? (
                <Box sx={{ maxWidth: '100%', overflowX: 'auto' }}>
                    <Table size="small" sx={{ minWidth: 600 }}>
                        <TableBody>
                            {rows.map((article) => {
                                const { meta, id } = article;
                                if (!meta) return null;
                                const status = statusOf(article);
                                const reason = status === 'blocked' ? meta.moderation?.reason : undefined;
                                return (
                                    <TableRow key={id} hover>
                                        <TableCell>
                                            <Link href={status === 'published' ? `/article/${id}` : `/draft/${id}`}>
                                                {meta.title}
                                            </Link>
                                            {reason ? (
                                                <Typography variant="caption" display="block" color="error">
                                                    {t('cabinet.articles.blocked_reason', { reason })}
                                                </Typography>
                                            ) : null}
                                        </TableCell>
                                        <TableCell align="right">
                                            <Chip
                                                size="small"
                                                label={t(`cabinet.status.${status}`)}
                                                color={STATUS_COLOR[status]}
                                            />
                                        </TableCell>
                                        <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                                            <Button size="small" onClick={() => router.push(`/editor/${id}`)}>
                                                {t('profile.edit_button')}
                                            </Button>
                                            {filter !== 'all_drafts' && status !== 'blocked' ? (
                                                <Button
                                                    size="small"
                                                    disabled={busyId === id}
                                                    onClick={() => togglePublish(article)}
                                                >
                                                    {status === 'published'
                                                        ? t('cabinet.articles.unpublish')
                                                        : t('cabinet.articles.publish')}
                                                </Button>
                                            ) : null}
                                            {filter !== 'all_drafts' ? (
                                                <Button
                                                    size="small"
                                                    color="error"
                                                    disabled={busyId === id}
                                                    onClick={() => remove(article)}
                                                >
                                                    {t('cabinet.articles.delete')}
                                                </Button>
                                            ) : null}
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>
                </Box>
            ) : (
                <Typography color="text.secondary">{t('cabinet.articles.empty')}</Typography>
            )}
        </Stack>
    );
};
