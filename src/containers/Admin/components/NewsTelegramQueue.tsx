'use client';
import React from 'react';
import { useDispatch } from 'react-redux';
import {
    Alert,
    Box,
    Button,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    Typography,
} from '@mui/material';
import TelegramIcon from '@mui/icons-material/Telegram';
import moment from 'moment';
import { useTranslation } from '@/modules/i18next';
import {
    deleteTelegramQueueRequest,
    sendTelegramQueueRequest,
    TelegramChannel,
    TelegramQueue,
    TelegramQueueItem,
    TelegramSendResult,
} from '@/modules/admin';

export interface NewsTelegramQueueProps {
    queue: TelegramQueue;
    channels: TelegramChannel[];
    onCreate: () => void;
    onEdit: (item: TelegramQueueItem) => void;
    onChange: () => void;
}

/** Чарга адкладзеных пастоў (NEWS-A9): чаканыя і няўдалыя. Адпраўленыя знікаюць і атрымліваюць пазнаку ў спісе навін */
export const NewsTelegramQueue = ({ queue, channels, onCreate, onEdit, onChange }: NewsTelegramQueueProps) => {
    const { t }: { t: any } = useTranslation();
    const dispatch = useDispatch();
    const [busy, setBusy] = React.useState(false);
    const [notice, setNotice] = React.useState<{ severity: 'success' | 'error'; text: string } | null>(null);

    const run = (action: any, id: string, confirmText: string, onDone?: (data: any) => typeof notice) => {
        if (!window.confirm(confirmText)) return;
        setBusy(true);
        setNotice(null);
        dispatch(
            action(
                { id },
                {
                    onSuccess: ({ data }: { data: any }) => {
                        setBusy(false);
                        setNotice(onDone?.(data) ?? null);
                        onChange();
                    },
                    onFailure: (failure: any) => {
                        setBusy(false);
                        setNotice({
                            severity: 'error',
                            text: failure?.response?.data?.message || t('admin.telegram.error'),
                        });
                        onChange();
                    },
                },
            ),
        );
    };

    const resultText = ({ title, ok, skipped, imageSkipped, error }: TelegramSendResult) =>
        [
            `${title}: ${ok ? t(skipped ? 'admin.telegram.already_sent' : 'admin.telegram.sent') : error}`,
            imageSkipped ? t('admin.telegram.image_skipped') : '',
        ]
            .filter(Boolean)
            .join('. ');

    const channelTitles = (item: TelegramQueueItem) =>
        item.chatIds.map((id) => channels.find(({ chatId }) => chatId === id)?.title ?? id).join(', ');

    return (
        <Box component="section" display="grid" gap={1}>
            <Box display="flex" alignItems="center" justifyContent="space-between" gap={2} flexWrap="wrap">
                <Typography variant="h6" component="h2">
                    {t('admin.telegram.queue_title')}
                </Typography>
                <Button variant="contained" startIcon={<TelegramIcon />} onClick={onCreate}>
                    {t('admin.telegram.own_post')}
                </Button>
            </Box>
            {notice ? (
                <Alert severity={notice.severity} onClose={() => setNotice(null)}>
                    {notice.text}
                </Alert>
            ) : null}
            {queue.items.length ? (
                <Box sx={{ overflowX: 'auto' }}>
                    <Table size="small" sx={{ minWidth: 720 }}>
                        <TableHead>
                            <TableRow>
                                <TableCell>{t('admin.telegram.time')}</TableCell>
                                <TableCell>{t('admin.news.title')}</TableCell>
                                <TableCell>{t('admin.telegram.channels')}</TableCell>
                                <TableCell align="right" />
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {queue.items.map((item) => {
                                const locked = busy || item.status === 'sending';
                                return (
                                    <TableRow key={item._id} hover>
                                        <TableCell sx={{ whiteSpace: 'nowrap' }}>
                                            {moment(item.scheduledAt).format('DD.MM.YYYY, HH:mm')}
                                        </TableCell>
                                        <TableCell>
                                            {item.title}
                                            {item.status === 'sending' ? ` — ${t('admin.telegram.sending')}` : ''}
                                            {item.status === 'failed' ? (
                                                <Typography variant="body2" color="error">
                                                    {t('admin.telegram.not_sent')}{' '}
                                                    {item.error || item.results?.map(resultText).join('; ')}
                                                </Typography>
                                            ) : null}
                                        </TableCell>
                                        <TableCell>{channelTitles(item)}</TableCell>
                                        <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                                            <Button size="small" disabled={locked} onClick={() => onEdit(item)}>
                                                {t('admin.telegram.edit')}
                                            </Button>
                                            <Button
                                                size="small"
                                                // пусты спіс — ва ўсе каналы нешта ўжо трапіла, паўтор дасць дублікат
                                                disabled={locked || !item.chatIds.length}
                                                onClick={() =>
                                                    run(
                                                        sendTelegramQueueRequest,
                                                        item._id,
                                                        t('admin.telegram.send_now_confirm', { title: item.title }),
                                                        ({ results }: { results: TelegramSendResult[] }) => ({
                                                            severity: results.every(({ ok }) => ok) ? 'success' : 'error',
                                                            text: results.map(resultText).join('; '),
                                                        }),
                                                    )
                                                }
                                            >
                                                {t('admin.telegram.send_now')}
                                            </Button>
                                            <Button
                                                size="small"
                                                color="error"
                                                disabled={locked}
                                                onClick={() =>
                                                    run(
                                                        deleteTelegramQueueRequest,
                                                        item._id,
                                                        t('admin.telegram.unschedule_confirm', { title: item.title }),
                                                    )
                                                }
                                            >
                                                {t('admin.telegram.remove')}
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>
                </Box>
            ) : (
                <Typography variant="body2" color="text.secondary">
                    {t('admin.telegram.queue_empty')}
                </Typography>
            )}
        </Box>
    );
};
