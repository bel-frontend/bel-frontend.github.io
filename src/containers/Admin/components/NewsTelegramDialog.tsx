'use client';
import React from 'react';
import { useDispatch } from 'react-redux';
import {
    Alert,
    Box,
    Button,
    Checkbox,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControlLabel,
    TextField,
    Typography,
} from '@mui/material';
import { useTranslation } from '@/modules/i18next';
import {
    AdminNewsItem,
    previewNewsTelegramRequest,
    sendNewsTelegramRequest,
    TelegramPreview,
    TelegramSendResult,
    TelegramSettings,
} from '@/modules/admin';

const PREVIEW_DELAY_MS = 400;

export interface NewsTelegramDialogProps {
    item: AdminNewsItem;
    settings: TelegramSettings;
    onSent: () => void;
    onClose: () => void;
}

/** Пост у Telegram: каналы, тэкст і прагляд. Фарматаванне робіць бэкэнд, таму прагляд = тое, што пойдзе ў канал */
export const NewsTelegramDialog = ({ item, settings, onSent, onClose }: NewsTelegramDialogProps) => {
    const { t }: { t: any } = useTranslation();
    const dispatch = useDispatch();
    const isSent = (chatId: string) => Boolean(item.telegram?.some((post) => post.chatId === chatId));

    const [chatIds, setChatIds] = React.useState(() =>
        settings.channels.filter(({ chatId, selected }) => selected && !isSent(chatId)).map(({ chatId }) => chatId),
    );
    const [withImage, setWithImage] = React.useState(settings.withImage);
    const [silent, setSilent] = React.useState(settings.silent);
    /** null — адмін тэкст не мяняў, паказваем той, што прыслаў бэкэнд */
    const [edited, setEdited] = React.useState<string | null>(null);
    const [preview, setPreview] = React.useState<TelegramPreview | null>(null);
    const [error, setError] = React.useState('');
    const [results, setResults] = React.useState<TelegramSendResult[]>([]);
    const [busy, setBusy] = React.useState(false);

    const errorText = (failure: any) => failure?.response?.data?.message || t('admin.telegram.error');

    React.useEffect(() => {
        let active = true;
        const timer = setTimeout(
            () =>
                dispatch(
                    previewNewsTelegramRequest(
                        { id: item._id, withImage, ...(edited !== null && { markdown: edited }) },
                        {
                            onSuccess: ({ data }: { data: TelegramPreview }) => {
                                if (!active) return;
                                setPreview(data);
                                setError('');
                            },
                            onFailure: (failure: any) => active && setError(errorText(failure)),
                        },
                    ),
                ),
            edited === null ? 0 : PREVIEW_DELAY_MS,
        );
        return () => {
            active = false;
            clearTimeout(timer);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [dispatch, item._id, withImage, edited]);

    const text = edited ?? preview?.markdown ?? '';
    const repeat = chatIds.some(isSent);

    const send = () => {
        setBusy(true);
        setError('');
        setResults([]);
        dispatch(
            sendNewsTelegramRequest(
                { id: item._id, chatIds, markdown: text, withImage, silent, repeat },
                {
                    onSuccess: ({ data }: { data: { results: TelegramSendResult[] } }) => {
                        setBusy(false);
                        setResults(data.results);
                        // Застаюцца толькі каналы, дзе нічога не выйшла, каб паўтор не даў дублікатаў
                        setChatIds(data.results.filter(({ ok, link }) => !ok && !link).map(({ chatId }) => chatId));
                        onSent();
                    },
                    onFailure: (failure: any) => {
                        setBusy(false);
                        setError(errorText(failure));
                        onSent();
                    },
                },
            ),
        );
    };

    return (
        <Dialog open onClose={busy ? undefined : onClose} fullWidth maxWidth="md">
            <DialogTitle>{t('admin.telegram.send_title')}</DialogTitle>
            <DialogContent>
                <Box display="grid" gap={3} gridTemplateColumns={{ xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' }}>
                    <Box display="grid" gap={1.5} alignContent="start">
                        <Box component="fieldset" sx={{ border: 0, p: 0, m: 0 }}>
                            <Typography variant="subtitle2" component="legend">
                                {t('admin.telegram.channels')}
                            </Typography>
                            {settings.channels.map(({ chatId, title }) => (
                                <FormControlLabel
                                    key={chatId}
                                    sx={{ display: 'flex' }}
                                    control={
                                        <Checkbox
                                            checked={chatIds.includes(chatId)}
                                            disabled={busy}
                                            onChange={(event) =>
                                                setChatIds((current) =>
                                                    event.target.checked
                                                        ? [...current, chatId]
                                                        : current.filter((id) => id !== chatId),
                                                )
                                            }
                                        />
                                    }
                                    label={isSent(chatId) ? `${title} — ${t('admin.telegram.already_sent')}` : title}
                                />
                            ))}
                        </Box>
                        <Box>
                            <FormControlLabel
                                control={
                                    <Checkbox
                                        checked={withImage && Boolean(preview?.imageUrl)}
                                        disabled={busy || !preview?.imageUrl}
                                        onChange={(event) => setWithImage(event.target.checked)}
                                    />
                                }
                                label={t(
                                    preview && !preview.imageUrl
                                        ? 'admin.telegram.no_image'
                                        : 'admin.telegram.with_image',
                                )}
                            />
                            <FormControlLabel
                                control={
                                    <Checkbox
                                        checked={silent}
                                        disabled={busy}
                                        onChange={(event) => setSilent(event.target.checked)}
                                    />
                                }
                                label={t('admin.telegram.silent')}
                            />
                        </Box>
                        <TextField
                            fullWidth
                            multiline
                            minRows={8}
                            maxRows={16}
                            label={t('admin.telegram.text')}
                            helperText={t('admin.telegram.text_hint')}
                            value={text}
                            disabled={busy || !preview}
                            onChange={(event) => setEdited(event.target.value)}
                        />
                    </Box>

                    <Box display="grid" gap={1} alignContent="start">
                        <Typography variant="subtitle2">
                            {t('admin.telegram.preview')}
                            {preview ? ` · ${t('admin.telegram.messages', { count: preview.messages.length })}` : ''}
                        </Typography>
                        {preview?.messages.map((html, index) => (
                            <Box
                                key={index}
                                sx={{ border: 1, borderColor: 'divider', borderRadius: 2, overflow: 'hidden' }}
                            >
                                {index === 0 && withImage && preview.imageUrl ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img
                                        src={preview.imageUrl}
                                        alt=""
                                        referrerPolicy="no-referrer"
                                        style={{ display: 'block', width: '100%', maxHeight: 260, objectFit: 'cover' }}
                                    />
                                ) : null}
                                <Typography
                                    variant="body2"
                                    component="div"
                                    sx={{
                                        p: 1.5,
                                        whiteSpace: 'pre-wrap',
                                        overflowWrap: 'anywhere',
                                        '& tg-spoiler': { bgcolor: 'action.selected', borderRadius: 0.5 },
                                        '& blockquote': { m: 0, pl: 1, borderLeft: 3, borderColor: 'primary.main' },
                                        '& pre': { m: 0, whiteSpace: 'pre-wrap' },
                                    }}
                                    // Бэкэнд экрануе тэкст і пакідае толькі тэгі Telegram (news_bot/telegram/markdown.ts)
                                    dangerouslySetInnerHTML={{ __html: html }}
                                />
                            </Box>
                        ))}
                    </Box>
                </Box>

                <Box display="grid" gap={1} mt={2}>
                    {repeat && !busy ? <Alert severity="warning">{t('admin.telegram.repeat_warning')}</Alert> : null}
                    {error ? <Alert severity="error">{error}</Alert> : null}
                    {results.map((result) => (
                        <Alert
                            key={result.chatId}
                            severity={!result.ok ? 'error' : result.imageSkipped ? 'warning' : 'success'}
                            action={
                                result.link ? (
                                    <Button
                                        color="inherit"
                                        size="small"
                                        href={result.link}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        {t('admin.telegram.open_post')}
                                    </Button>
                                ) : null
                            }
                        >
                            {result.title}: {result.ok ? t('admin.telegram.sent') : result.error}
                            {result.imageSkipped ? `. ${t('admin.telegram.image_skipped')}` : ''}
                        </Alert>
                    ))}
                </Box>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose} disabled={busy}>
                    {t(results.length ? 'admin.telegram.close' : 'admin.cancel')}
                </Button>
                <Button
                    variant="contained"
                    disabled={busy || !preview || !text.trim() || !chatIds.length}
                    onClick={send}
                >
                    {t(busy ? 'admin.telegram.sending' : 'admin.telegram.send')}
                </Button>
            </DialogActions>
        </Dialog>
    );
};
