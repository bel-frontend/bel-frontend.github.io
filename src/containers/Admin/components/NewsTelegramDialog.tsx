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
    Radio,
    RadioGroup,
    TextField,
    Typography,
} from '@mui/material';
import moment from 'moment';
import { useTranslation } from '@/modules/i18next';
import {
    AdminNewsItem,
    previewNewsTelegramRequest,
    previewTelegramQueueRequest,
    scheduleTelegramRequest,
    sendNewsTelegramRequest,
    TelegramPreview,
    TelegramQueue,
    TelegramQueueItem,
    TelegramSendResult,
    TelegramSettings,
    updateTelegramQueueRequest,
} from '@/modules/admin';
import { ImageUploadButton } from './ImageUploadButton';

const PREVIEW_DELAY_MS = 400;
/** Фармат поля datetime-local: мясцовы час без пояса */
const INPUT_TIME = 'YYYY-MM-DDTHH:mm';
const DISPLAY_TIME = 'DD.MM.YYYY, HH:mm';

type When = 'now' | 'queue' | 'time';

export interface NewsTelegramDialogProps {
    /** Навіна са спіса або з чаргі (на сайце яе ўжо можа не быць). Няма — свой пост */
    item?: Pick<AdminNewsItem, '_id' | 'telegram'>;
    settings: TelegramSettings;
    queue: TelegramQueue;
    /** Рэдагаванне паста з чаргі */
    queued?: TelegramQueueItem;
    onSent: () => void;
    /** Пост у чарзе: акно можна закрываць */
    onScheduled: (message: string) => void;
    onClose: () => void;
}

/** Пост у Telegram: каналы, тэкст і прагляд. Фарматаванне робіць бэкэнд, таму прагляд = тое, што пойдзе ў канал */
export const NewsTelegramDialog = ({
    item,
    settings,
    queue,
    queued,
    onSent,
    onScheduled,
    onClose,
}: NewsTelegramDialogProps) => {
    const { t }: { t: any } = useTranslation();
    const dispatch = useDispatch();
    const isOwn = !item;
    const isSent = (chatId: string) => Boolean(item?.telegram?.some((post) => post.chatId === chatId));
    const waiting = (chatId: string) =>
        queue.items.find(
            (other) =>
                item &&
                other.newsId === item._id &&
                other._id !== queued?._id &&
                other.status !== 'failed' &&
                other.chatIds.includes(chatId),
        );
    const isTaken = (chatId: string) => isSent(chatId) || Boolean(waiting(chatId));
    const channelNote = (chatId: string) => {
        if (isSent(chatId)) return ` — ${t('admin.telegram.already_sent')}`;
        const other = waiting(chatId);
        return other ? ` — ${t('admin.telegram.already_queued', { time: moment(other.scheduledAt).format(DISPLAY_TIME) })}` : '';
    };

    const [chatIds, setChatIds] = React.useState(() =>
        settings.channels
            .filter(({ chatId, selected }) => (queued ? queued.chatIds.includes(chatId) : selected && !isTaken(chatId)))
            .map(({ chatId }) => chatId),
    );
    const [withImage, setWithImage] = React.useState((queued ?? settings).withImage);
    const [silent, setSilent] = React.useState((queued ?? settings).silent);
    const [when, setWhen] = React.useState<When>(queued ? 'time' : 'now');
    const [time, setTime] = React.useState(() =>
        moment(queued && moment(queued.scheduledAt).isAfter() ? queued.scheduledAt : queue.nextSlot).format(INPUT_TIME),
    );
    const timeInput = React.useRef<HTMLInputElement>(null);
    /** Новы свой пост пачынаецца з аднаго подпісу */
    const ownStart = settings.signature ? `\n\n${settings.signature}` : '';
    /** null — тэкст навіны адмін не мяняў, паказваем той, што прыслаў бэкэнд */
    const [edited, setEdited] = React.useState<string | null>(isOwn ? (queued?.markdown ?? ownStart) : null);
    /** Выява свайго паста; у навіны яна свая */
    const [ownImage, setOwnImage] = React.useState(queued?.imageUrl ?? '');
    const [preview, setPreview] = React.useState<TelegramPreview | null>(null);
    const [error, setError] = React.useState('');
    const [results, setResults] = React.useState<TelegramSendResult[]>([]);
    const [busy, setBusy] = React.useState(false);

    const errorText = (failure: any) => failure?.response?.data?.message || t('admin.telegram.error');

    const isEmpty = isOwn && (!edited?.trim() || edited.trim() === settings.signature.trim());

    React.useEffect(() => {
        if (isEmpty) {
            setPreview(null);
            setError('');
            return undefined;
        }
        let active = true;
        const timer = setTimeout(
            () =>
                dispatch(
                    (queued && item ? previewTelegramQueueRequest : previewNewsTelegramRequest)(
                        item
                            ? { id: queued?._id ?? item._id, withImage, ...(edited !== null && { markdown: edited }) }
                            : { markdown: edited, imageUrl: ownImage },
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
    }, [dispatch, item?._id, queued?._id, withImage, edited, ownImage, isEmpty]);

    const text = edited ?? preview?.markdown ?? '';
    // Навіны можа не быць у спісе (іншая старонка, фільтр), таму глядзім і на згоду, дадзеную раней
    const repeat = chatIds.some((id) => isTaken(id) || (queued?.repeat && queued.chatIds.includes(id)));

    const post = {
        chatIds,
        markdown: text,
        silent,
        repeat,
        ...(isOwn ? { withImage: Boolean(ownImage), imageUrl: ownImage } : { withImage }),
    };
    const onFailure = (failure: any) => {
        setBusy(false);
        setError(errorText(failure));
        onSent();
    };

    const schedule = () => {
        setBusy(true);
        setError('');
        dispatch(
            (queued ? updateTelegramQueueRequest : scheduleTelegramRequest)(
                {
                    ...post,
                    id: queued?._id ?? item?._id,
                    ...(when === 'time' && { scheduledAt: moment(time).toISOString() }),
                },
                {
                    onSuccess: ({ data }: { data: { item: TelegramQueueItem } }) =>
                        onScheduled(
                            t('admin.telegram.scheduled', {
                                time: moment(data.item.scheduledAt).format(DISPLAY_TIME),
                            }),
                        ),
                    onFailure,
                },
            ),
        );
    };

    const send = () => {
        setBusy(true);
        setError('');
        setResults([]);
        dispatch(
            sendNewsTelegramRequest(
                { id: item?._id, ...post },
                {
                    onSuccess: ({ data }: { data: { results: TelegramSendResult[] } }) => {
                        setBusy(false);
                        setResults(data.results);
                        // Застаюцца толькі каналы, дзе нічога не выйшла, каб паўтор не даў дублікатаў
                        setChatIds(data.results.filter(({ ok, link }) => !ok && !link).map(({ chatId }) => chatId));
                        onSent();
                    },
                    onFailure,
                },
            ),
        );
    };

    const openPicker = () => {
        setWhen('time');
        try {
            timeInput.current?.showPicker();
        } catch {
            // стары браўзер: час можна набраць у полі
        }
    };
    /** Напісаны тэкст не губляем ад выпадковага кліку міма акна */
    const dismiss = () => {
        if (!busy && (results.length || edited === null || isEmpty)) onClose();
    };

    const submitLabel = when === 'now' ? (busy ? 'sending' : 'send') : queued ? 'save' : 'schedule';

    return (
        <Dialog open onClose={dismiss} fullWidth maxWidth="md">
            <DialogTitle>{t(`admin.telegram.${queued ? 'edit_title' : isOwn ? 'own_post' : 'send_title'}`)}</DialogTitle>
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
                                    label={`${title}${channelNote(chatId)}`}
                                />
                            ))}
                        </Box>
                        <Box>
                            {isOwn ? (
                                <Box display="flex" alignItems="center" gap={1}>
                                    {ownImage ? (
                                        // eslint-disable-next-line @next/next/no-img-element
                                        <img
                                            src={ownImage}
                                            alt=""
                                            style={{ width: 64, height: 48, objectFit: 'cover', borderRadius: 4 }}
                                        />
                                    ) : null}
                                    <ImageUploadButton
                                        label={t(`admin.telegram.${ownImage ? 'image_replace' : 'image_add'}`)}
                                        disabled={busy}
                                        onUploaded={setOwnImage}
                                        onError={(message) => setError(message || t('admin.telegram.error'))}
                                    />
                                    {ownImage ? (
                                        <Button color="error" disabled={busy} onClick={() => setOwnImage('')}>
                                            {t('admin.telegram.remove')}
                                        </Button>
                                    ) : null}
                                </Box>
                            ) : (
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
                            )}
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
                        <Box>
                            <Typography variant="subtitle2" id="telegram-when">
                                {t('admin.telegram.when')}
                            </Typography>
                            <RadioGroup
                                aria-labelledby="telegram-when"
                                value={when}
                                onChange={(event) => setWhen(event.target.value as When)}
                            >
                                {(queued ? (['queue', 'time'] as const) : (['now', 'queue', 'time'] as const)).map(
                                    (value) => (
                                        <FormControlLabel
                                            key={value}
                                            value={value}
                                            disabled={busy}
                                            control={<Radio size="small" />}
                                            label={t(`admin.telegram.when_${value}`, {
                                                time: moment(queue.nextSlot).format(DISPLAY_TIME),
                                            })}
                                        />
                                    ),
                                )}
                            </RadioGroup>
                            <TextField
                                type="datetime-local"
                                size="small"
                                fullWidth
                                sx={{ mt: 1 }}
                                label={t('admin.telegram.date_time')}
                                helperText={t('admin.telegram.time_hint')}
                                value={time}
                                disabled={busy}
                                inputRef={timeInput}
                                InputLabelProps={{ shrink: true }}
                                inputProps={{ min: moment().format(INPUT_TIME), onClick: openPicker }}
                                onChange={(event) => {
                                    setTime(event.target.value);
                                    setWhen('time');
                                }}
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
                            disabled={busy || (!isOwn && !preview)}
                            onChange={(event) => setEdited(event.target.value)}
                        />
                    </Box>

                    <Box display="grid" gap={1} alignContent="start">
                        <Typography variant="subtitle2">
                            {t('admin.telegram.preview')}
                            {preview ? ` · ${t('admin.telegram.messages', { count: preview.messages.length })}` : ''}
                        </Typography>
                        {isEmpty ? (
                            <Typography variant="body2" color="text.secondary">
                                {t('admin.telegram.preview_empty')}
                            </Typography>
                        ) : null}
                        {preview?.messages.map((html, index) => (
                            <Box
                                key={index}
                                sx={{ border: 1, borderColor: 'divider', borderRadius: 2, overflow: 'hidden' }}
                            >
                                {index === 0 && (isOwn || withImage) && preview.imageUrl ? (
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
                    disabled={busy || !preview || !text.trim() || !chatIds.length || (when === 'time' && !time)}
                    onClick={when === 'now' ? send : schedule}
                >
                    {t(`admin.telegram.${submitLabel}`)}
                </Button>
            </DialogActions>
        </Dialog>
    );
};
