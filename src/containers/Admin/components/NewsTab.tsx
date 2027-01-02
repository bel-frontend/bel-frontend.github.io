'use client';
import React from 'react';
import Link from 'next/link';
import { useDispatch, useSelector } from 'react-redux';
import {
    Alert,
    Box,
    Button,
    Checkbox,
    Chip,
    FormControlLabel,
    MenuItem,
    Pagination,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    TextField,
    Typography,
} from '@mui/material';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import ScheduleIcon from '@mui/icons-material/Schedule';
import TelegramIcon from '@mui/icons-material/Telegram';
import moment from 'moment';
import { useTranslation } from '@/modules/i18next';
import { getCategoryLabel, NEWS_CATEGORIES } from '@/modules/news/api';
import {
    AdminNewsItem,
    AdminNewsStats,
    clearSentArticlesRequest,
    deleteAllNewsRequest,
    deleteNewsRequest,
    getAdminNewsRequest,
    getAdminNewsSelector,
    getAdminNewsStatsRequest,
    getAdminNewsStatsSelector,
    getNewsTelegramRequest,
    getTelegramQueueRequest,
    TelegramQueue,
    TelegramQueueItem,
    TelegramStatus,
} from '@/modules/admin';
import { NewsTelegramDialog } from './NewsTelegramDialog';
import { NewsTelegramQueue } from './NewsTelegramQueue';
import { NewsTelegramSettings } from './NewsTelegramSettings';

const PAGE_SIZE = 50;
const QUEUE_REFRESH_MS = 60 * 1000;

const NO_FILTERS = { category: '', date: '' };

type Notice = { severity: 'success' | 'error'; text: string } | null;

export const NewsTab = () => {
    const { t }: { t: any } = useTranslation();
    const dispatch = useDispatch();
    const stats: AdminNewsStats | undefined = useSelector(getAdminNewsStatsSelector);
    const list: { items: AdminNewsItem[]; total: number } | undefined = useSelector(getAdminNewsSelector);
    const [page, setPage] = React.useState(1);
    const [filters, setFilters] = React.useState(NO_FILTERS);
    const [includeFetched, setIncludeFetched] = React.useState(false);
    const [busy, setBusy] = React.useState(false);
    const [notice, setNotice] = React.useState<Notice>(null);
    const [telegram, setTelegram] = React.useState<TelegramStatus | null>(null);
    const [settingsOpen, setSettingsOpen] = React.useState(false);
    const [sendId, setSendId] = React.useState<string | null>(null);
    const [queue, setQueue] = React.useState<TelegramQueue | null>(null);
    const [queuedEdit, setQueuedEdit] = React.useState<TelegramQueueItem | null>(null);

    const [ownPost, setOwnPost] = React.useState(false);

    const loadQueue = React.useCallback(
        () =>
            dispatch(getTelegramQueueRequest({}, { onSuccess: ({ data }: { data: TelegramQueue }) => setQueue(data) })),
        [dispatch],
    );

    const refresh = React.useCallback(() => {
        loadQueue();
        dispatch(getAdminNewsStatsRequest());
        const day = filters.date ? moment(filters.date) : null;
        dispatch(
            getAdminNewsRequest({
                page,
                limit: PAGE_SIZE,
                ...(filters.category && { category: filters.category }),
                // Дзень — паводле гадзінніка адміна, як і час у спісе
                ...(day && { from: day.toISOString(), to: day.clone().add(1, 'day').toISOString() }),
            }),
        );
    }, [dispatch, loadQueue, page, filters]);

    const isFiltered = Boolean(filters.category || filters.date);
    const changeFilters = (changes: Partial<typeof NO_FILTERS>) => {
        setFilters((current) => ({ ...current, ...changes }));
        setPage(1);
    };

    React.useEffect(() => {
        refresh();
    }, [refresh]);

    React.useEffect(() => {
        dispatch(
            getNewsTelegramRequest({}, { onSuccess: ({ data }: { data: TelegramStatus }) => setTelegram(data) }),
        );
    }, [dispatch]);

    // Пакуль у чарзе нешта чакае, сочым, ці выйшла
    const isWaiting = Boolean(queue?.items.some(({ status }) => status !== 'failed'));
    React.useEffect(() => {
        if (!isWaiting) return undefined;
        const timer = setInterval(refresh, QUEUE_REFRESH_MS);
        return () => clearInterval(timer);
    }, [isWaiting, refresh]);

    /** Пакуль каналаў няма, «У TG» і «Свой пост» вядуць у налады */
    const openTelegram = (open: () => void) =>
        telegram?.bot && telegram.settings.channels.length ? open() : setSettingsOpen(true);

    /** Агульная абгортка: confirm → запыт → паведамленне → абнаўленне */
    const run = (confirmText: string, action: any, payload: any, onDone: (data: any) => string) => {
        if (!window.confirm(confirmText)) {
            return;
        }
        setBusy(true);
        setNotice(null);
        dispatch(
            action(payload, {
                onSuccess: (data: any) => {
                    setBusy(false);
                    setNotice({ severity: 'success', text: onDone(data) });
                    refresh();
                    return true;
                },
                onFailure: () => {
                    setBusy(false);
                    setNotice({ severity: 'error', text: t('admin.news.error') });
                    return true;
                },
            }),
        );
    };

    const items = list?.items || [];
    const dialogNewsId = queuedEdit?.newsId ?? sendId;
    const sendItem = items.find((item) => item._id === dialogNewsId);
    const closeDialog = () => {
        setSendId(null);
        setQueuedEdit(null);
        setOwnPost(false);
    };
    const totalPages = Math.ceil((list?.total || 0) / PAGE_SIZE);

    return (
        <Box display="grid" gap={3}>
            {stats ? (
                <Typography variant="body2" color="text.secondary">
                    {t('admin.news.stats', {
                        news: stats.news,
                        hidden: stats.hiddenNews,
                        sent: stats.sentArticles,
                        fetched: stats.fetchedArticles,
                    })}
                </Typography>
            ) : null}

            {notice ? (
                <Alert severity={notice.severity} onClose={() => setNotice(null)}>
                    {notice.text}
                </Alert>
            ) : null}

            {/* 1. Ачыстка sentArticlesWithNews */}
            <Box component="section" display="grid" gap={1}>
                <Typography variant="h6" component="h2">
                    {t('admin.news.history_title')}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    {t('admin.news.history_hint')}
                </Typography>
                <FormControlLabel
                    control={
                        <Checkbox checked={includeFetched} onChange={(e) => setIncludeFetched(e.target.checked)} />
                    }
                    label={t('admin.news.include_fetched')}
                />
                <Box>
                    <Button
                        color="warning"
                        variant="outlined"
                        disabled={busy}
                        onClick={() =>
                            run(
                                t('admin.news.clear_history_confirm', {
                                    fetched: includeFetched ? ' + fetchedArticles' : '',
                                }),
                                clearSentArticlesRequest,
                                { includeFetched },
                                (data) =>
                                    t('admin.news.clear_history_done', {
                                        sent: data?.sentDeleted ?? 0,
                                        fetched: data?.fetchedDeleted ?? 0,
                                    }),
                            )
                        }
                    >
                        {t('admin.news.clear_history')}
                    </Button>
                </Box>
            </Box>

            {telegram && queue ? (
                <NewsTelegramQueue
                    queue={queue}
                    channels={telegram.settings.channels}
                    onCreate={() => openTelegram(() => setOwnPost(true))}
                    onEdit={setQueuedEdit}
                    onChange={refresh}
                />
            ) : null}

            {/* 2. Навіны на сайце */}
            <Box component="section" display="grid" gap={1}>
                <Box display="flex" alignItems="center" justifyContent="space-between" gap={2} flexWrap="wrap">
                    <Typography variant="h6" component="h2">
                        {t('admin.news.list_title')}
                    </Typography>
                    <Box display="flex" gap={1} flexWrap="wrap">
                        <Button
                            variant="outlined"
                            startIcon={<TelegramIcon />}
                            disabled={!telegram}
                            onClick={() => setSettingsOpen(true)}
                        >
                            {t('admin.telegram.settings')}
                        </Button>
                        <Button
                            color="error"
                            variant="contained"
                            disabled={busy || (!items.length && !isFiltered)}
                            onClick={() =>
                                run(t(`admin.news.delete_all_confirm${isFiltered ? '_filtered' : ''}`), deleteAllNewsRequest, {}, (data) =>
                                    t('admin.news.delete_all_done', { count: data?.deleted ?? 0 }),
                                )
                            }
                        >
                            {t('admin.news.delete_all')}
                        </Button>
                    </Box>
                </Box>
                <Box display="flex" alignItems="flex-end" gap={1} flexWrap="wrap" my={1}>
                    <TextField
                        select
                        size="small"
                        sx={{ minWidth: 200 }}
                        label={t('admin.news.category')}
                        value={filters.category}
                        InputLabelProps={{ shrink: true }}
                        SelectProps={{ displayEmpty: true }}
                        onChange={(event) => changeFilters({ category: event.target.value })}
                    >
                        <MenuItem value="">{t('admin.news.all_categories')}</MenuItem>
                        {NEWS_CATEGORIES.map(({ id, label }) => (
                            <MenuItem key={id} value={id}>
                                {label}
                            </MenuItem>
                        ))}
                    </TextField>
                    <TextField
                        type="date"
                        size="small"
                        sx={{ minWidth: 200 }}
                        label={t('admin.news.date')}
                        value={filters.date}
                        InputLabelProps={{ shrink: true }}
                        inputProps={{ max: moment().format('YYYY-MM-DD') }}
                        onChange={(event) => changeFilters({ date: event.target.value })}
                    />
                    {isFiltered ? (
                        <Button onClick={() => changeFilters(NO_FILTERS)}>{t('admin.news.reset_filters')}</Button>
                    ) : null}
                </Box>
                <Box sx={{ overflowX: 'auto' }}>
                    <Table size="small" sx={{ minWidth: 720 }}>
                        <TableHead>
                            <TableRow>
                                <TableCell>{t('admin.news.title')}</TableCell>
                                <TableCell>{t('admin.news.category')}</TableCell>
                                <TableCell>{t('admin.news.source')}</TableCell>
                                <TableCell>{t('admin.news.published')}</TableCell>
                                <TableCell align="right" />
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {items.map((item) => (
                                <TableRow key={item._id} hover>
                                    <TableCell>
                                        <Link href={`/news/${item._id}`} target="_blank">
                                            {item.title}
                                        </Link>
                                        {item.hidden ? (
                                            <Chip size="small" label={t('admin.news.hidden')} sx={{ ml: 1 }} />
                                        ) : null}
                                        {queue?.items
                                            .filter(({ newsId, status }) => newsId === item._id && status !== 'failed')
                                            .map(({ _id, scheduledAt }) => (
                                                <Chip
                                                    key={_id}
                                                    size="small"
                                                    variant="outlined"
                                                    icon={<ScheduleIcon />}
                                                    label={moment(scheduledAt).format('DD.MM, HH:mm')}
                                                    title={t('admin.telegram.queue_title')}
                                                    sx={{ ml: 1 }}
                                                />
                                            ))}
                                        {item.telegram?.map((post) => (
                                            <Chip
                                                key={`${post.chatId}-${post.sentAt}`}
                                                size="small"
                                                variant="outlined"
                                                icon={<TelegramIcon />}
                                                label={post.title}
                                                title={new Date(post.sentAt).toLocaleString('be')}
                                                sx={{ ml: 1 }}
                                                {...(post.link
                                                    ? {
                                                          component: 'a',
                                                          href: post.link,
                                                          target: '_blank',
                                                          rel: 'noopener noreferrer',
                                                          clickable: true,
                                                      }
                                                    : {})}
                                            />
                                        ))}
                                    </TableCell>
                                    <TableCell>{getCategoryLabel(item.category)}</TableCell>
                                    <TableCell>
                                        <a href={item.link} target="_blank" rel="noopener noreferrer">
                                            {item.source}
                                        </a>
                                    </TableCell>
                                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                                        {new Date(item.publishedAt).toLocaleString('be')}
                                    </TableCell>
                                    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                                        <Button
                                            size="small"
                                            startIcon={<TelegramIcon />}
                                            // схаваную навіну бэкэнд не адпраўляе
                                            disabled={busy || !telegram || !queue || item.hidden}
                                            aria-label={t('admin.telegram.send_label', { title: item.title })}
                                            onClick={() => openTelegram(() => setSendId(item._id))}
                                        >
                                            {t('admin.telegram.send_short')}
                                        </Button>
                                        <Button
                                            size="small"
                                            color="error"
                                            startIcon={<DeleteOutlineIcon />}
                                            disabled={busy}
                                            onClick={() =>
                                                run(
                                                    t('admin.news.delete_confirm', { title: item.title }),
                                                    deleteNewsRequest,
                                                    { id: item._id },
                                                    () => t('admin.news.delete_all_done', { count: 1 }),
                                                )
                                            }
                                        >
                                            {t('admin.news.delete')}
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {!items.length ? (
                                <TableRow>
                                    <TableCell colSpan={5}>
                                        <Typography variant="body2" color="text.secondary" textAlign="center" py={2}>
                                            {t(`admin.news.${isFiltered ? 'empty_filtered' : 'empty'}`)}
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            ) : null}
                        </TableBody>
                    </Table>
                </Box>
                {totalPages > 1 ? (
                    <Box display="flex" justifyContent="center">
                        <Pagination count={totalPages} page={page} shape="rounded" onChange={(_, value) => setPage(value)} />
                    </Box>
                ) : null}
            </Box>

            {telegram && settingsOpen ? (
                <NewsTelegramSettings
                    status={telegram}
                    onChange={setTelegram}
                    onClose={() => setSettingsOpen(false)}
                />
            ) : null}
            {telegram && queue && (queuedEdit || sendItem || ownPost) ? (
                <NewsTelegramDialog
                    key={queuedEdit?._id ?? sendId ?? 'own'}
                    item={sendItem ?? (queuedEdit?.newsId ? { _id: queuedEdit.newsId } : undefined)}
                    settings={telegram.settings}
                    queue={queue}
                    queued={queuedEdit ?? undefined}
                    onSent={refresh}
                    onScheduled={(text) => {
                        closeDialog();
                        setNotice({ severity: 'success', text });
                        refresh();
                    }}
                    onClose={closeDialog}
                />
            ) : null}
        </Box>
    );
};
