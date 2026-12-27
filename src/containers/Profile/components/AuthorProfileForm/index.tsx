'use client';
/**
 * Укладка «Профіль аўтара»: псеўданім, адрас старонкі, аватар, «пра сябе», спасылкі (USR-2, USR-5).
 * Бэкэнд правярае ўсё яшчэ раз (authors AUT-1…AUT-3), тут — толькі падказкі.
 */
import React from 'react';
import Link from 'next/link';
import { useDispatch, useSelector } from 'react-redux';
import {
    Alert,
    Avatar,
    Box,
    Button,
    IconButton,
    MenuItem,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import { useTranslation } from '@/modules/i18next';
import {
    AUTHOR_LIMITS,
    AUTHOR_SLUG_PATTERN,
    AuthorLink,
    AuthorProfile,
    authorHref,
    getMyAuthorProfileRequest,
    getMyAuthorProfileSelector,
    saveMyAuthorProfileRequest,
} from '@/modules/authors';
import { AUTHOR_LINK_KINDS, findLinkKind } from '@/modules/authors/links';
import { uploadImageForArticleRequest } from '@/modules/files';
import type { CabinetTabProps } from '../../tabs';
import { slugify } from '../../slugify';

type Form = Pick<AuthorProfile, 'displayName' | 'slug' | 'avatar' | 'bio' | 'links'>;

const EMPTY: Form = { displayName: '', slug: '', avatar: '', bio: '', links: [] };

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://bel-geek.com';

export const AuthorProfileForm = (_props: CabinetTabProps) => {
    const { t } = useTranslation();
    const dispatch = useDispatch();
    const loaded: { profile?: AuthorProfile | null } | undefined = useSelector(getMyAuthorProfileSelector);
    const saved = loaded?.profile ?? null;

    const [form, setForm] = React.useState<Form>(EMPTY);
    // пакуль карыстальнік сам не правіў slug, ён ідзе за псеўданімам
    const [slugTouched, setSlugTouched] = React.useState(false);
    const [busy, setBusy] = React.useState(false);
    const [notice, setNotice] = React.useState<{ severity: 'success' | 'error'; text: string } | null>(null);

    React.useEffect(() => {
        dispatch(getMyAuthorProfileRequest());
    }, [dispatch]);

    React.useEffect(() => {
        if (saved) {
            setForm({ ...EMPTY, ...saved, links: saved.links ?? [] });
            setSlugTouched(true);
        }
    }, [saved]);

    const set = <K extends keyof Form>(key: K, value: Form[K]) => setForm((prev) => ({ ...prev, [key]: value }));

    const onNameChange = (value: string) =>
        setForm((prev) => ({ ...prev, displayName: value, slug: slugTouched ? prev.slug : slugify(value) }));

    const setLink = (index: number, patch: Partial<AuthorLink>) =>
        set(
            'links',
            form.links.map((link, i) => (i === index ? { ...link, ...patch } : link)),
        );

    const uploadAvatar = (file?: File) => {
        if (!file) return;
        const data = new FormData();
        data.append('image', file);
        data.append('artickle_id', '');
        setBusy(true);
        dispatch(
            uploadImageForArticleRequest(
                { data },
                {
                    onSuccess: ({ data: res }: any) => {
                        setBusy(false);
                        if (res?.url) set('avatar', res.url);
                        return true;
                    },
                    onFailure: () => {
                        setBusy(false);
                        setNotice({ severity: 'error', text: t('cabinet.author.avatar_error') });
                        return true;
                    },
                },
            ),
        );
    };

    const slugValid = AUTHOR_SLUG_PATTERN.test(form.slug);
    const nameValid = form.displayName.trim().length >= AUTHOR_LIMITS.displayName.min;

    const save = () => {
        setBusy(true);
        setNotice(null);
        dispatch(
            saveMyAuthorProfileRequest(
                { ...form, links: form.links.filter((link) => link.url.trim()) },
                {
                    onSuccess: () => {
                        setBusy(false);
                        setNotice({ severity: 'success', text: t('cabinet.author.saved') });
                        dispatch(getMyAuthorProfileRequest());
                        return true;
                    },
                    onFailure: (error: any) => {
                        setBusy(false);
                        const data = error?.response?.data;
                        setNotice({
                            severity: 'error',
                            text: data?.message || data?.error || t('cabinet.author.save_error'),
                        });
                        return true;
                    },
                },
            ),
        );
    };

    return (
        <Stack spacing={2.5} sx={{ maxWidth: 640 }}>
            <Typography variant="body2">{t('cabinet.author.intro')}</Typography>

            <Stack direction="row" spacing={2} alignItems="center">
                <Avatar src={form.avatar || undefined} alt="" sx={{ width: 72, height: 72 }}>
                    {form.displayName.trim().slice(0, 2).toUpperCase()}
                </Avatar>
                <Button component="label" disabled={busy}>
                    {t('cabinet.author.avatar_upload')}
                    <input
                        hidden
                        type="file"
                        accept="image/*"
                        onChange={(event) => uploadAvatar(event.target.files?.[0])}
                    />
                </Button>
                {form.avatar ? (
                    <Button color="secondary" onClick={() => set('avatar', '')}>
                        {t('cabinet.author.avatar_remove')}
                    </Button>
                ) : null}
            </Stack>

            <TextField
                label={t('cabinet.author.display_name')}
                value={form.displayName}
                onChange={(event) => onNameChange(event.target.value)}
                inputProps={{ maxLength: AUTHOR_LIMITS.displayName.max }}
                helperText={t('cabinet.author.display_name_help')}
                error={Boolean(form.displayName) && !nameValid}
                required
            />

            <TextField
                label={t('cabinet.author.slug')}
                value={form.slug}
                onChange={(event) => {
                    setSlugTouched(true);
                    set('slug', event.target.value.toLowerCase());
                }}
                inputProps={{ maxLength: 30 }}
                error={Boolean(form.slug) && !slugValid}
                helperText={
                    form.slug && !slugValid
                        ? t('cabinet.author.slug_rules')
                        : `${SITE_URL}${authorHref(form.slug || '…')}`
                }
                required
            />

            <TextField
                label={t('cabinet.author.bio')}
                value={form.bio}
                onChange={(event) => set('bio', event.target.value)}
                inputProps={{ maxLength: AUTHOR_LIMITS.bio }}
                helperText={`${form.bio?.length ?? 0} / ${AUTHOR_LIMITS.bio}`}
                multiline
                minRows={3}
            />

            <Box>
                <Typography variant="subtitle2" gutterBottom>
                    {t('cabinet.author.links')}
                </Typography>
                <Stack spacing={1.5}>
                    {form.links.map((link, index) => (
                        <Stack key={index} direction={{ xs: 'column', sm: 'row' }} spacing={1}>
                            <TextField
                                select
                                size="small"
                                value={link.kind}
                                onChange={(event) => setLink(index, { kind: event.target.value })}
                                sx={{ minWidth: 140 }}
                                aria-label={t('cabinet.author.link_kind')}
                            >
                                {AUTHOR_LINK_KINDS.map((item) => (
                                    <MenuItem key={item.kind} value={item.kind}>
                                        {item.label}
                                    </MenuItem>
                                ))}
                            </TextField>
                            <TextField
                                size="small"
                                fullWidth
                                value={link.url}
                                placeholder={findLinkKind(link.kind).placeholder}
                                onChange={(event) => setLink(index, { url: event.target.value })}
                                error={Boolean(link.url) && !link.url.startsWith('https://')}
                                aria-label={t('cabinet.author.link_url')}
                            />
                            <IconButton
                                aria-label={t('cabinet.author.link_remove')}
                                onClick={() => set('links', form.links.filter((_, i) => i !== index))}
                            >
                                ×
                            </IconButton>
                        </Stack>
                    ))}
                    {form.links.length < AUTHOR_LIMITS.links ? (
                        <Box>
                            <Button
                                size="small"
                                onClick={() => set('links', [...form.links, { kind: 'site', url: '' }])}
                            >
                                + {t('cabinet.author.link_add')}
                            </Button>
                        </Box>
                    ) : null}
                    <Typography variant="caption">{t('cabinet.author.links_help')}</Typography>
                </Stack>
            </Box>

            {notice ? <Alert severity={notice.severity}>{notice.text}</Alert> : null}

            <Stack direction="row" spacing={2} alignItems="center">
                <Button variant="contained" onClick={save} disabled={busy || !slugValid || !nameValid}>
                    {t('cabinet.author.save')}
                </Button>
                {saved?.slug ? (
                    <Link href={authorHref(saved.slug)} target="_blank">
                        {t('cabinet.author.open_public')} ↗
                    </Link>
                ) : null}
            </Stack>
        </Stack>
    );
};
