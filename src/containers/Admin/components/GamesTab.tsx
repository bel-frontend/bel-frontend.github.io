'use client';
import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    Alert,
    Box,
    Button,
    Checkbox,
    Chip,
    FormControlLabel,
    MenuItem,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    TextField,
    ToggleButton,
    ToggleButtonGroup,
    Typography,
} from '@mui/material';

import { useTranslation } from '@/modules/i18next';
import { Game, GameKind, gameHref } from '@/modules/games/api';
import { CATALOG_SECTIONS, findGameSection } from '@/modules/games/sections';
import {
    addGameRequest,
    checkGameUrlRequest,
    deleteGameRequest,
    getGamesAdminRequest,
    getGamesAdminSelector,
    updateGameRequest,
} from '@/modules/admin';

type Notice = {
    severity: 'success' | 'error' | 'info' | 'warning';
    text: string;
} | null;

interface GameForm {
    section: string;
    url: string;
    title: string;
    description: string;
    cover: string;
    sourceUrl: string;
    license: string;
    author: string;
    body: string;
    tags: string;
    kind: GameKind;
    published: boolean;
    pinned: boolean;
}

const EMPTY_FORM: GameForm = {
    // раздзелы — з рэестра (src/modules/games/sections.ts), як і табы на сайце
    section: CATALOG_SECTIONS[0].id,
    url: '',
    title: '',
    description: '',
    cover: '',
    sourceUrl: '',
    license: '',
    author: '',
    body: '',
    tags: '',
    kind: 'embed',
    published: true,
    pinned: false,
};

const toForm = (game: Game): GameForm => ({
    section: game.section || CATALOG_SECTIONS[0].id,
    url: game.url,
    title: game.title,
    description: game.description || '',
    cover: game.cover || '',
    sourceUrl: game.sourceUrl || '',
    license: game.license || '',
    author: game.author || '',
    body: game.body || '',
    tags: game.tags.join(', '),
    kind: game.kind,
    published: game.published,
    pinned: game.pinned,
});

/** Адмінка «Гульні»: каталог спасылак і браўзерных гульняў, якія можна ўбудаваць */
export const GamesTab = () => {
    const { t }: { t: any } = useTranslation();
    const dispatch = useDispatch();
    const games: { items: Game[] } | undefined = useSelector(
        getGamesAdminSelector,
    );

    const [form, setForm] = React.useState<GameForm>(EMPTY_FORM);
    const [editId, setEditId] = React.useState<string | null>(null);
    const [notice, setNotice] = React.useState<Notice>(null);
    const [check, setCheck] = React.useState<{
        embeddable: boolean;
        reason?: string;
    } | null>(null);
    const [busy, setBusy] = React.useState(false);
    const [sectionFilter, setSectionFilter] = React.useState<string>('all');

    const refresh = React.useCallback(
        () => dispatch(getGamesAdminRequest()),
        [dispatch],
    );
    React.useEffect(() => {
        refresh();
    }, [refresh]);

    const set = <K extends keyof GameForm>(key: K, value: GameForm[K]) =>
        setForm((prev) => ({ ...prev, [key]: value }));

    const run = (action: any, payload: any, onDone?: (data: any) => void) => {
        setBusy(true);
        dispatch(
            action(payload, {
                onSuccess: (data: any) => {
                    setBusy(false);
                    onDone?.(data);
                    return true;
                },
                onFailure: (error: any) => {
                    setBusy(false);
                    const message =
                        error?.response?.data?.error || error?.message || '';
                    setNotice({
                        severity: 'error',
                        text: t('admin.games.error', { message }),
                    });
                    return true;
                },
            }),
        );
    };

    const runCheck = () =>
        run(checkGameUrlRequest, { url: form.url }, (data) => {
            setCheck({
                embeddable: Boolean(data?.embeddable),
                reason: data?.reason,
            });
            setForm((prev) => ({
                ...prev,
                url: data?.url || prev.url,
                title: prev.title || data?.title || '',
                description: prev.description || data?.description || '',
                cover: prev.cover || data?.cover || '',
                kind: data?.embeddable ? prev.kind : 'link',
            }));
        });

    const reset = () => {
        setForm(EMPTY_FORM);
        setEditId(null);
        setCheck(null);
    };

    const save = () => {
        const payload = { ...form, tags: form.tags };
        if (editId) {
            run(updateGameRequest, { id: editId, ...payload }, () => {
                setNotice({
                    severity: 'success',
                    text: t('admin.games.saved'),
                });
                reset();
                refresh();
            });
        } else {
            run(addGameRequest, payload, () => {
                setNotice({
                    severity: 'success',
                    text: t('admin.games.added'),
                });
                reset();
                refresh();
            });
        }
    };

    const patch = (game: Game, data: Partial<Game>) =>
        run(updateGameRequest, { id: game._id, ...data }, () => refresh());

    const allItems = games?.items || [];
    const items =
        sectionFilter === 'all'
            ? allItems
            : allItems.filter((game) => game.section === sectionFilter);
    const sectionLabel = (id: string) => findGameSection(id)?.label ?? id;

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

            <Box display="grid" gap={2}>
                <Typography variant="body2" color="text.secondary">
                    {t('admin.games.hint')}
                </Typography>
                <Box display="flex" gap={1} flexWrap="wrap">
                    <TextField
                        size="small"
                        label={t('admin.games.url')}
                        value={form.url}
                        onChange={(event) => set('url', event.target.value)}
                        sx={{ flex: '1 1 320px' }}
                    />
                    <Button
                        variant="outlined"
                        disabled={busy || !form.url.trim()}
                        onClick={runCheck}
                    >
                        {busy
                            ? t('admin.games.checking')
                            : t('admin.games.check')}
                    </Button>
                </Box>
                {check ? (
                    <Alert severity={check.embeddable ? 'success' : 'warning'}>
                        {check.embeddable
                            ? t('admin.games.embed_ok')
                            : t('admin.games.embed_no', {
                                  reason: check.reason,
                              })}
                    </Alert>
                ) : null}
                <Box
                    display="grid"
                    gap={1.5}
                    gridTemplateColumns={{ xs: '1fr', md: '1fr 1fr' }}
                >
                    <TextField
                        select
                        size="small"
                        label={t('admin.games.section')}
                        value={form.section}
                        onChange={(e) => set('section', e.target.value)}
                        sx={{ gridColumn: { md: '1 / -1' } }}
                    >
                        {CATALOG_SECTIONS.map((section) => (
                            <MenuItem key={section.id} value={section.id}>
                                {section.label}
                            </MenuItem>
                        ))}
                    </TextField>
                    <TextField
                        size="small"
                        label={t('admin.games.title')}
                        value={form.title}
                        onChange={(e) => set('title', e.target.value)}
                    />
                    <TextField
                        size="small"
                        label={t('admin.games.tags')}
                        value={form.tags}
                        onChange={(e) => set('tags', e.target.value)}
                    />
                    <TextField
                        size="small"
                        label={t('admin.games.description')}
                        value={form.description}
                        onChange={(e) => set('description', e.target.value)}
                        multiline
                        minRows={2}
                        sx={{ gridColumn: { md: '1 / -1' } }}
                    />
                    <TextField
                        size="small"
                        label={t('admin.games.body')}
                        helperText={t('admin.games.body_hint')}
                        value={form.body}
                        onChange={(e) => set('body', e.target.value)}
                        multiline
                        minRows={4}
                        sx={{ gridColumn: { md: '1 / -1' } }}
                    />
                    <TextField
                        size="small"
                        label={t('admin.games.cover')}
                        value={form.cover}
                        onChange={(e) => set('cover', e.target.value)}
                    />
                    <TextField
                        size="small"
                        label={t('admin.games.source')}
                        value={form.sourceUrl}
                        onChange={(e) => set('sourceUrl', e.target.value)}
                    />
                    <TextField
                        size="small"
                        label={t('admin.games.license')}
                        value={form.license}
                        onChange={(e) => set('license', e.target.value)}
                    />
                    <TextField
                        size="small"
                        label={t('admin.games.author')}
                        value={form.author}
                        onChange={(e) => set('author', e.target.value)}
                    />
                </Box>
                <Box display="flex" gap={2} alignItems="center" flexWrap="wrap">
                    <Typography variant="body2">
                        {t('admin.games.kind')}
                    </Typography>
                    <ToggleButtonGroup
                        size="small"
                        exclusive
                        value={form.kind}
                        onChange={(_event, value) =>
                            value ? set('kind', value) : null
                        }
                    >
                        <ToggleButton
                            value="embed"
                            disabled={check?.embeddable === false}
                        >
                            {t('admin.games.kind_embed')}
                        </ToggleButton>
                        <ToggleButton value="link">
                            {t('admin.games.kind_link')}
                        </ToggleButton>
                    </ToggleButtonGroup>
                    <FormControlLabel
                        control={
                            <Checkbox
                                checked={form.published}
                                onChange={(e) =>
                                    set('published', e.target.checked)
                                }
                            />
                        }
                        label={t('admin.games.published')}
                    />
                    <FormControlLabel
                        control={
                            <Checkbox
                                checked={form.pinned}
                                onChange={(e) =>
                                    set('pinned', e.target.checked)
                                }
                            />
                        }
                        label={t('admin.games.pinned')}
                    />
                </Box>
                <Box display="flex" gap={1}>
                    <Button
                        variant="contained"
                        disabled={
                            busy || !form.url.trim() || !form.title.trim()
                        }
                        onClick={save}
                    >
                        {editId ? t('admin.games.save') : t('admin.games.add')}
                    </Button>
                    {editId ? (
                        <Button onClick={reset}>
                            {t('admin.games.cancel_edit')}
                        </Button>
                    ) : null}
                </Box>
            </Box>

            <Box>
                <Typography variant="h6" gutterBottom>
                    {t('admin.games.list_title')}
                </Typography>
                <ToggleButtonGroup
                    size="small"
                    exclusive
                    value={sectionFilter}
                    onChange={(_event, value) =>
                        value ? setSectionFilter(value) : null
                    }
                    sx={{ mb: 1.5, flexWrap: 'wrap' }}
                >
                    <ToggleButton value="all">
                        {t('admin.games.all_sections')} ({allItems.length})
                    </ToggleButton>
                    {CATALOG_SECTIONS.map((section) => (
                        <ToggleButton key={section.id} value={section.id}>
                            {section.label} (
                            {
                                allItems.filter(
                                    (game) => game.section === section.id,
                                ).length
                            }
                            )
                        </ToggleButton>
                    ))}
                </ToggleButtonGroup>
                {items.length ? (
                    <Box sx={{ overflowX: 'auto' }}>
                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    <TableCell />
                                    <TableCell>
                                        {t('admin.games.title')}
                                    </TableCell>
                                    <TableCell>
                                        {t('admin.games.section')}
                                    </TableCell>
                                    <TableCell>
                                        {t('admin.games.kind')}
                                    </TableCell>
                                    <TableCell>
                                        {t('admin.games.published')}
                                    </TableCell>
                                    <TableCell>
                                        {t('admin.games.pinned')}
                                    </TableCell>
                                    <TableCell />
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {items.map((game) => (
                                    <TableRow
                                        key={game._id}
                                        selected={editId === game._id}
                                    >
                                        <TableCell sx={{ width: 96 }}>
                                            {game.cover ? (
                                                // eslint-disable-next-line @next/next/no-img-element
                                                <img
                                                    src={game.cover}
                                                    alt=""
                                                    width={88}
                                                    style={{
                                                        display: 'block',
                                                        aspectRatio: '16 / 10',
                                                        objectFit: 'cover',
                                                    }}
                                                />
                                            ) : null}
                                        </TableCell>
                                        <TableCell>
                                            <a
                                                href={gameHref(game)}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                {game.title}
                                            </a>
                                            <Box
                                                display="flex"
                                                gap={0.5}
                                                flexWrap="wrap"
                                                mt={0.5}
                                            >
                                                {game.tags.map((tag) => (
                                                    <Chip
                                                        key={tag}
                                                        size="small"
                                                        label={tag}
                                                    />
                                                ))}
                                            </Box>
                                        </TableCell>
                                        <TableCell>
                                            {sectionLabel(game.section)}
                                        </TableCell>
                                        <TableCell>
                                            {game.kind === 'embed'
                                                ? t('admin.games.kind_embed')
                                                : t('admin.games.kind_link')}
                                        </TableCell>
                                        <TableCell>
                                            <Checkbox
                                                checked={game.published}
                                                disabled={busy}
                                                onChange={(e) =>
                                                    patch(game, {
                                                        published:
                                                            e.target.checked,
                                                    })
                                                }
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <Checkbox
                                                checked={game.pinned}
                                                disabled={busy}
                                                onChange={(e) =>
                                                    patch(game, {
                                                        pinned: e.target
                                                            .checked,
                                                    })
                                                }
                                            />
                                        </TableCell>
                                        <TableCell
                                            sx={{ whiteSpace: 'nowrap' }}
                                        >
                                            <Button
                                                size="small"
                                                onClick={() => {
                                                    setEditId(game._id);
                                                    setForm(toForm(game));
                                                    setCheck(null);
                                                    window.scrollTo({
                                                        top: 0,
                                                        behavior: 'smooth',
                                                    });
                                                }}
                                            >
                                                {t('admin.games.edit')}
                                            </Button>
                                            <Button
                                                size="small"
                                                color="error"
                                                disabled={busy}
                                                onClick={() => {
                                                    if (
                                                        window.confirm(
                                                            t(
                                                                'admin.games.delete_confirm',
                                                                {
                                                                    title: game.title,
                                                                },
                                                            ),
                                                        )
                                                    ) {
                                                        run(
                                                            deleteGameRequest,
                                                            { id: game._id },
                                                            () => refresh(),
                                                        );
                                                    }
                                                }}
                                            >
                                                {t('admin.games.delete')}
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </Box>
                ) : (
                    <Typography color="text.secondary">
                        {t('admin.games.empty')}
                    </Typography>
                )}
            </Box>
        </Box>
    );
};
