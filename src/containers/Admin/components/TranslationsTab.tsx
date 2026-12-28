'use client';
import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    Alert,
    Box,
    Button,
    MenuItem,
    Pagination,
    Table,
    TableBody,
    TableCell,
    TableRow,
    TextField,
    ToggleButton,
    ToggleButtonGroup,
    Typography,
} from '@mui/material';

import { useTranslation } from '@/modules/i18next';
import { uploadImageForArticleRequest } from '@/modules/files';
import {
    AdminTranslation,
    TRANSLATION_LIMITS,
    TranslationStatus,
} from '@/modules/translations';
import {
    TRANSLATION_TYPES,
    TRANSLATION_VOICES,
    isSerial,
    optionLabel,
    releaseLabel,
} from '@/modules/translations/catalog';
import {
    addTranslationRequest,
    checkTranslationUrlRequest,
    deleteTranslationRequest,
    getTranslationsAdminRequest,
    getTranslationsAdminSelector,
    getTranslationsQueueRequest,
    getTranslationsQueueSelector,
    updateTranslationRequest,
} from '@/modules/admin';

const PAGE_SIZE = 50;

const EMPTY_FORM = {
    type: TRANSLATION_TYPES[0].id,
    voice: TRANSLATION_VOICES[0].id,
    title: '',
    originalTitle: '',
    year: '',
    season: '',
    episodes: '',
    team: '',
    url: '',
    cover: '',
    description: '',
};
type TranslationForm = typeof EMPTY_FORM;

/** Тэкставыя палі, якія запаўняе «Праверыць», калі яны пустыя */
const CHECKED_TEXTS = [
    'title',
    'originalTitle',
    'year',
    'season',
    'episodes',
    'team',
    'cover',
    'description',
] as const;
/** Пра гэтыя палі папярэджваем, калі сайт іх не паказаў */
const CHECKED_BY_HAND = ['type', 'voice', 'team'] as const;

const hasOption = (options: { id: string }[], id?: string) =>
    options.some((option) => option.id === id);

const toForm = (item: AdminTranslation): TranslationForm => ({
    type: item.type,
    voice: item.voice,
    title: item.title,
    originalTitle: item.originalTitle || '',
    year: item.year ? String(item.year) : '',
    season: item.season ? String(item.season) : '',
    episodes: item.episodes || '',
    team: item.team,
    url: item.url,
    cover: item.cover || '',
    description: item.description || '',
});

type ListFilter = 'published' | 'hidden';
type ListData = { items: AdminTranslation[]; total: number } | undefined;

interface RowsProps {
    items: AdminTranslation[];
    busy: boolean;
    editId: string | null;
    onStatus: (item: AdminTranslation, status: TranslationStatus) => void;
    onEdit: (item: AdminTranslation) => void;
    onDelete: (item: AdminTranslation) => void;
}

/** Адна табліца для чаргі і для спіса: дзеянні залежаць толькі ад статусу рэліза */
const Rows = ({
    items,
    busy,
    editId,
    onStatus,
    onEdit,
    onDelete,
}: RowsProps) => {
    const { t }: { t: any } = useTranslation();
    return (
        <Box sx={{ overflowX: 'auto' }}>
            <Table size="small">
                <TableBody>
                    {items.map((item) => (
                        <TableRow key={item._id} selected={editId === item._id}>
                            <TableCell sx={{ width: 64 }}>
                                {item.cover ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img
                                        src={item.cover}
                                        alt=""
                                        width={48}
                                        style={{
                                            display: 'block',
                                            aspectRatio: '2 / 3',
                                            objectFit: 'cover',
                                        }}
                                    />
                                ) : null}
                            </TableCell>
                            <TableCell>
                                <b>{item.title}</b>
                                {releaseLabel(item) ? ` · ${releaseLabel(item)}` : ''}
                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                >
                                    {[
                                        optionLabel(
                                            TRANSLATION_TYPES,
                                            item.type,
                                        ),
                                        optionLabel(
                                            TRANSLATION_VOICES,
                                            item.voice,
                                        ),
                                        item.team,
                                    ].join(' · ')}
                                </Typography>
                                <a
                                    href={item.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    style={{ wordBreak: 'break-all' }}
                                >
                                    {item.url}
                                </a>
                            </TableCell>
                            <TableCell sx={{ whiteSpace: 'nowrap' }}>
                                {item.status !== 'published' ? (
                                    <Button
                                        size="small"
                                        variant="contained"
                                        disabled={busy}
                                        onClick={() =>
                                            onStatus(item, 'published')
                                        }
                                    >
                                        {t('admin.translations.publish')}
                                    </Button>
                                ) : null}
                                {item.status !== 'hidden' ? (
                                    <Button
                                        size="small"
                                        disabled={busy}
                                        onClick={() => onStatus(item, 'hidden')}
                                    >
                                        {t('admin.translations.hide')}
                                    </Button>
                                ) : null}
                                <Button
                                    size="small"
                                    onClick={() => onEdit(item)}
                                >
                                    {t('admin.translations.edit')}
                                </Button>
                                <Button
                                    size="small"
                                    color="error"
                                    disabled={busy}
                                    onClick={() => onDelete(item)}
                                >
                                    {t('admin.translations.delete')}
                                </Button>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </Box>
    );
};

/** Адмінка «Пераклады»: чарга прапаноў, форма рэліза, спіс апублікаванага і схаванага */
export const TranslationsTab = () => {
    const { t }: { t: any } = useTranslation();
    const dispatch = useDispatch();
    const queue: ListData = useSelector(getTranslationsQueueSelector);
    const list: ListData = useSelector(getTranslationsAdminSelector);

    const [form, setForm] = React.useState<TranslationForm>(EMPTY_FORM);
    const [editId, setEditId] = React.useState<string | null>(null);
    const [filter, setFilter] = React.useState<ListFilter>('published');
    const [page, setPage] = React.useState(1);
    const [busy, setBusy] = React.useState(false);
    const [notice, setNotice] = React.useState<{
        severity: 'success' | 'warning' | 'error';
        text: string;
    } | null>(null);
    const formRef = React.useRef<HTMLDivElement>(null);

    const refresh = React.useCallback(() => {
        dispatch(getTranslationsQueueRequest());
        dispatch(
            getTranslationsAdminRequest({
                status: filter,
                page,
                limit: PAGE_SIZE,
            }),
        );
    }, [dispatch, filter, page]);
    React.useEffect(() => {
        refresh();
    }, [refresh]);

    const set = (key: keyof TranslationForm, value: string) =>
        setForm((prev) => ({ ...prev, [key]: value }));

    const run = (action: any, payload: any, onDone: (data: any) => void) => {
        setBusy(true);
        dispatch(
            action(payload, {
                // сюды прыходзіць увесь адказ, цела — у data
                onSuccess: (response: any) => {
                    setBusy(false);
                    onDone(response?.data);
                    return true;
                },
                onFailure: (error: any) => {
                    setBusy(false);
                    setNotice({
                        severity: 'error',
                        text: t('admin.translations.error', {
                            message:
                                error?.response?.data?.error ||
                                error?.message ||
                                '',
                        }),
                    });
                    return true;
                },
            }),
        );
    };

    const reset = () => {
        setForm(EMPTY_FORM);
        setEditId(null);
    };

    const check = () =>
        run(checkTranslationUrlRequest, { url: form.url }, (data = {}) => {
            setForm((prev) => {
                const next = { ...prev, url: data.url || prev.url };
                CHECKED_TEXTS.forEach((key) => {
                    next[key] = prev[key] || String(data[key] ?? '');
                });
                // у спісах заўсёды нешта выбрана, таму ў новым рэлізе верым сайту
                if (!editId) {
                    if (hasOption(TRANSLATION_TYPES, data.type)) {
                        next.type = data.type;
                    }
                    if (hasOption(TRANSLATION_VOICES, data.voice)) {
                        next.voice = data.voice;
                    }
                }
                return next;
            });
            const missing = CHECKED_BY_HAND.filter(
                (key) => !data[key] && (key !== 'team' || !form.team),
            );
            setNotice(
                missing.length && !editId
                    ? {
                          severity: 'warning',
                          text: t('admin.translations.check_missing', {
                              fields: missing
                                  .map((key) => t(`translations.fields.${key}`))
                                  .join(', '),
                          }),
                      }
                    : null,
            );
        });

    const uploadCover = (file?: File) => {
        if (!file) return;
        const data = new FormData();
        data.append('image', file);
        data.append('artickle_id', '');
        run(uploadImageForArticleRequest, { data }, (image) => {
            if (image?.url) set('cover', image.url);
        });
    };

    const save = () => {
        // у фільма сезона няма, нават калі поле запоўнілі да змены тыпу
        const data = isSerial(form.type)
            ? form
            : { ...form, season: '', episodes: '' };
        const [action, payload] = editId
            ? [updateTranslationRequest, { id: editId, ...data }]
            : [addTranslationRequest, data];
        run(action, payload, () => {
            setNotice({
                severity: 'success',
                text: t(
                    editId
                        ? 'admin.translations.saved'
                        : 'admin.translations.added',
                ),
            });
            reset();
            refresh();
        });
    };

    const rowProps = {
        busy,
        editId,
        onStatus: (item: AdminTranslation, status: TranslationStatus) =>
            run(updateTranslationRequest, { id: item._id, status }, refresh),
        onEdit: (item: AdminTranslation) => {
            setEditId(item._id);
            setForm(toForm(item));
            formRef.current?.scrollIntoView({ behavior: 'smooth' });
        },
        onDelete: (item: AdminTranslation) => {
            if (
                window.confirm(
                    t('admin.translations.delete_confirm', {
                        title: item.title,
                    }),
                )
            ) {
                run(deleteTranslationRequest, { id: item._id }, () => {
                    if (editId === item._id) reset();
                    refresh();
                });
            }
        },
    };

    const queued = queue?.items ?? [];
    const items = list?.items ?? [];
    const pages = Math.ceil((list?.total ?? 0) / PAGE_SIZE);

    const field = (key: keyof TranslationForm, props: object = {}) => (
        <TextField
            size="small"
            label={t(`translations.fields.${key}`)}
            value={form[key]}
            onChange={(event) => set(key, event.target.value)}
            inputProps={{
                maxLength: (TRANSLATION_LIMITS as Record<string, number>)[key],
            }}
            {...props}
        />
    );
    const select = (
        key: 'type' | 'voice',
        options: { id: string; label: string }[],
    ) =>
        field(key, {
            select: true,
            children: options.map(({ id, label }) => (
                <MenuItem key={id} value={id}>
                    {label}
                </MenuItem>
            )),
        });

    return (
        <Box display="grid" gap={3}>
            {notice ? (
                <Alert
                    severity={notice.severity}
                    onClose={() => setNotice(null)}
                >
                    {notice.text}
                </Alert>
            ) : null}

            {queued.length ? (
                <Box>
                    <Typography variant="h6" gutterBottom>
                        {t('admin.translations.queue_title')} ({queue?.total})
                    </Typography>
                    <Rows items={queued} {...rowProps} />
                </Box>
            ) : null}

            <Box display="grid" gap={2} ref={formRef}>
                <Typography variant="h6">
                    {t(
                        editId
                            ? 'admin.translations.edit_title'
                            : 'admin.translations.add_title',
                    )}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    {t('admin.translations.hint')}
                </Typography>
                <Box display="flex" gap={1} flexWrap="wrap">
                    {field('url', { sx: { flex: '1 1 320px' } })}
                    <Button
                        variant="outlined"
                        disabled={busy || !form.url.trim()}
                        onClick={check}
                    >
                        {t('admin.translations.check')}
                    </Button>
                </Box>
                <Box
                    display="grid"
                    gap={1.5}
                    gridTemplateColumns={{ xs: '1fr', md: '1fr 1fr' }}
                >
                    {select('type', TRANSLATION_TYPES)}
                    {select('voice', TRANSLATION_VOICES)}
                    {field('title', { required: true })}
                    {field('originalTitle')}
                    {isSerial(form.type) ? (
                        <>
                            {field('season')}
                            {field('episodes', {
                                helperText: t(
                                    'admin.translations.episodes_hint',
                                ),
                            })}
                        </>
                    ) : null}
                    {field('year')}
                    {field('team', { required: true })}
                    <Box display="flex" gap={1}>
                        {field('cover', { sx: { flex: 1 } })}
                        <Button component="label" disabled={busy}>
                            {t('admin.translations.upload')}
                            <input
                                hidden
                                type="file"
                                accept="image/*"
                                onChange={(event) => {
                                    uploadCover(event.target.files?.[0]);
                                    event.target.value = '';
                                }}
                            />
                        </Button>
                    </Box>
                    {field('description', {
                        multiline: true,
                        minRows: 3,
                        sx: { gridColumn: { md: '1 / -1' } },
                    })}
                </Box>
                <Box display="flex" gap={1}>
                    <Button
                        variant="contained"
                        disabled={
                            busy ||
                            !form.url.trim() ||
                            !form.title.trim() ||
                            !form.team.trim()
                        }
                        onClick={save}
                    >
                        {t(
                            editId
                                ? 'admin.translations.save'
                                : 'admin.translations.add',
                        )}
                    </Button>
                    {editId ? (
                        <Button onClick={reset}>
                            {t('admin.translations.cancel_edit')}
                        </Button>
                    ) : null}
                </Box>
            </Box>

            <Box>
                <ToggleButtonGroup
                    size="small"
                    exclusive
                    value={filter}
                    onChange={(_event, value) => {
                        if (value) {
                            setFilter(value);
                            setPage(1);
                        }
                    }}
                    sx={{ mb: 1.5 }}
                >
                    <ToggleButton value="published">
                        {t('admin.translations.published')}
                    </ToggleButton>
                    <ToggleButton value="hidden">
                        {t('admin.translations.hidden')}
                    </ToggleButton>
                </ToggleButtonGroup>
                {items.length ? (
                    <Rows items={items} {...rowProps} />
                ) : (
                    <Typography color="text.secondary">
                        {t('admin.translations.empty')}
                    </Typography>
                )}
                {pages > 1 ? (
                    <Pagination
                        count={pages}
                        page={page}
                        onChange={(_event, value) => setPage(value)}
                        sx={{ mt: 2 }}
                    />
                ) : null}
            </Box>
        </Box>
    );
};
