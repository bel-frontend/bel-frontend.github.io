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
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    Typography,
} from '@mui/material';
import { useTranslation } from '@/modules/i18next';
import {
    checkRegistryRequest,
    getRegistryRequest,
    getRegistrySelector,
    RegistryMatch,
    RegistryState,
    updateRegistryMatchRequest,
} from '@/modules/admin';

type Notice = { severity: 'success' | 'error'; text: string } | null;

const formatDate = (value?: string) =>
    value ? new Date(value).toLocaleString('be') : '—';

const isActive = (match: RegistryMatch) =>
    match.status === 'open' && !match.resolvedAt;

/** Адмінка «Рэестр»: супадзенні сайта са знешнім спісам (крыніца — bf_backend registry_watch) */
export const RegistryTab = () => {
    const { t }: { t: any } = useTranslation();
    const dispatch = useDispatch();
    const data:
        | { state: RegistryState | null; items: RegistryMatch[] }
        | undefined = useSelector(getRegistrySelector);
    const [busy, setBusy] = React.useState(false);
    const [checking, setChecking] = React.useState(false);
    const [showClosed, setShowClosed] = React.useState(false);
    const [notice, setNotice] = React.useState<Notice>(null);

    const refresh = React.useCallback(
        () => dispatch(getRegistryRequest()),
        [dispatch],
    );
    React.useEffect(() => {
        refresh();
    }, [refresh]);

    const run = (
        action: any,
        payload: any,
        onDone?: (result: any) => void,
        onEnd?: () => void,
    ) => {
        setBusy(true);
        setNotice(null);
        const finish = () => {
            setBusy(false);
            onEnd?.();
            refresh();
        };
        dispatch(
            action(payload, {
                onSuccess: (result: any) => {
                    onDone?.(result);
                    finish();
                    return true;
                },
                onFailure: (error: any) => {
                    const message =
                        error?.response?.data?.error || error?.message || '';
                    setNotice({
                        severity: 'error',
                        text: t('admin.registry.error', { message }),
                    });
                    finish();
                    return true;
                },
            }),
        );
    };

    const check = () => {
        setChecking(true);
        run(
            checkRegistryRequest,
            {},
            (result) =>
                setNotice({
                    severity: 'success',
                    text: t('admin.registry.done', {
                        entries: result?.entries ?? 0,
                        matches: result?.matches ?? 0,
                    }),
                }),
            () => setChecking(false),
        );
    };

    const state = data?.state;
    const items = (data?.items || []).filter(
        (match) => showClosed || isActive(match),
    );

    return (
        <Box display="grid" gap={2}>
            <Typography variant="body2" color="text.secondary">
                {t('admin.registry.hint')}
            </Typography>

            {notice ? (
                <Alert severity={notice.severity} onClose={() => setNotice(null)}>
                    {notice.text}
                </Alert>
            ) : null}
            {state?.lastError ? (
                <Alert severity="warning">
                    {t('admin.registry.last_error', { message: state.lastError })}
                </Alert>
            ) : null}

            <Box display="flex" alignItems="center" gap={2} flexWrap="wrap">
                <Button variant="contained" disabled={busy} onClick={check}>
                    {checking
                        ? t('admin.registry.checking')
                        : t('admin.registry.check')}
                </Button>
                <Typography variant="body2" color="text.secondary">
                    {state?.lastSuccessAt ? (
                        <>
                            {t('admin.registry.last_success', {
                                date: formatDate(state.lastSuccessAt),
                            })}
                            <br />
                            {t('admin.registry.file_date', {
                                date: formatDate(state.file?.modifiedAt),
                                entries: state.entries ?? 0,
                            })}
                        </>
                    ) : (
                        t('admin.registry.never')
                    )}
                </Typography>
            </Box>

            <FormControlLabel
                control={
                    <Checkbox
                        checked={showClosed}
                        onChange={(e) => setShowClosed(e.target.checked)}
                    />
                }
                label={t('admin.registry.show_closed')}
            />

            <Box sx={{ overflowX: 'auto' }}>
                <Table size="small" sx={{ minWidth: 720 }}>
                    <TableHead>
                        <TableRow>
                            <TableCell>{t('admin.registry.where')}</TableCell>
                            <TableCell>{t('admin.registry.matched')}</TableCell>
                            <TableCell>{t('admin.registry.entry')}</TableCell>
                            <TableCell align="right" />
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {items.map((match) => (
                            <TableRow key={match._id} hover sx={{ verticalAlign: 'top' }}>
                                <TableCell>
                                    <Typography variant="caption" color="text.secondary" component="div">
                                        {t(`admin.registry.direction.${match.direction}`)}
                                    </Typography>
                                    {t(`admin.registry.kind.${match.target.kind}`)}:{' '}
                                    <a href={match.target.url} target="_blank" rel="noopener noreferrer">
                                        {match.target.title || match.target.url}
                                    </a>
                                </TableCell>
                                <TableCell sx={{ minWidth: 150, overflowWrap: 'anywhere' }}>
                                    {/* толькі тэкст: спасылку на рэсурс са спіса не робім */}
                                    {match.matched}
                                    <Box display="flex" gap={0.5} flexWrap="wrap" mt={0.5}>
                                        <Chip
                                            size="small"
                                            color={match.confidence === 'exact' ? 'error' : 'warning'}
                                            label={t(`admin.registry.${match.confidence}`)}
                                        />
                                        {match.status === 'ignored' ? (
                                            <Chip size="small" label={t('admin.registry.ignored')} />
                                        ) : null}
                                        {match.resolvedAt ? (
                                            <Chip size="small" color="success" label={t('admin.registry.resolved')} />
                                        ) : null}
                                    </Box>
                                    <Typography variant="caption" color="text.secondary" component="div" mt={0.5}>
                                        {t('admin.registry.found')}: {formatDate(match.firstSeenAt)}
                                    </Typography>
                                </TableCell>
                                <TableCell sx={{ maxWidth: 380, wordBreak: 'break-word' }}>
                                    <Box sx={{ maxHeight: 120, overflowY: 'auto' }}>{match.entryText}</Box>
                                    <Typography variant="caption" color="text.secondary">
                                        {match.decision}
                                    </Typography>
                                </TableCell>
                                <TableCell align="right">
                                    <Button
                                        size="small"
                                        disabled={busy}
                                        onClick={() =>
                                            run(updateRegistryMatchRequest, {
                                                id: match._id,
                                                status: match.status === 'open' ? 'ignored' : 'open',
                                            })
                                        }
                                    >
                                        {match.status === 'open'
                                            ? t('admin.registry.ignore')
                                            : t('admin.registry.reopen')}
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                        {/* «Няма» пішам толькі пасля ўдалай праверкі */}
                        {!items.length && state?.lastSuccessAt ? (
                            <TableRow>
                                <TableCell colSpan={4}>
                                    <Typography variant="body2" color="text.secondary" textAlign="center" py={2}>
                                        {t('admin.registry.empty')}
                                    </Typography>
                                </TableCell>
                            </TableRow>
                        ) : null}
                    </TableBody>
                </Table>
            </Box>
        </Box>
    );
};
