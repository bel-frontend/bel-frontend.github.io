'use client';
import React from 'react';
import { useDispatch } from 'react-redux';
import {
    Alert,
    Button,
    Checkbox,
    Chip,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControlLabel,
    Radio,
    RadioGroup,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import { useTranslation } from '@/modules/i18next';
import {
    AdminUserContent,
    BanContentMode,
    banUserRequest,
    getUserContentRequest,
} from '@/modules/admin';

/** Што зрабіць з кантэнтам. Новы варыянт — радок тут і значэнне на бэкэндзе */
const MODES: { mode: BanContentMode; needsDeleteRight?: boolean }[] = [
    { mode: 'hide' },
    { mode: 'delete', needsDeleteRight: true },
    { mode: 'keep' },
];

const REASON_TEMPLATES = ['spam', 'insults', 'rules'];

export interface BanDialogProps {
    userId: string;
    initialReason?: string;
    onClose: () => void;
    onDone: (mode: BanContentMode) => void;
}

/**
 * Адзінае акно бана (USR-A5). Мантуецца, толькі калі патрэбнае: `{userId ? <BanDialog … /> : null}`,
 * таму стан заўсёды новы.
 */
export const BanDialog = ({ userId, initialReason = '', onClose, onDone }: BanDialogProps) => {
    const { t }: { t: any } = useTranslation();
    const dispatch = useDispatch();
    const [info, setInfo] = React.useState<AdminUserContent | null>(null);
    const [failed, setFailed] = React.useState(false);
    const [reason, setReason] = React.useState(initialReason);
    const [mode, setMode] = React.useState<BanContentMode>('hide');
    const [confirmed, setConfirmed] = React.useState(false);
    const [busy, setBusy] = React.useState(false);

    React.useEffect(() => {
        let active = true;
        dispatch(
            getUserContentRequest(
                { user_id: userId },
                {
                    onSuccess: ({ data }: { data: AdminUserContent }) => {
                        if (!active) return;
                        setInfo(data);
                        setReason((current) => current || data.user.ban_reason || '');
                    },
                    onFailure: () => active && setFailed(true),
                },
            ),
        );
        return () => {
            active = false;
        };
    }, [dispatch, userId]);

    const counts = Object.entries(info?.counts || {}).filter(([, count]) => count > 0);
    const canSubmit =
        Boolean(info && !info.forbidden && reason.trim()) && !busy && (mode !== 'delete' || confirmed);

    const submit = () => {
        setBusy(true);
        dispatch(
            banUserRequest(
                { user_id: userId, reason: reason.trim(), content: mode },
                { onSuccess: () => onDone(mode), onFailure: () => setBusy(false) },
            ),
        );
    };

    const renderBody = () => {
        if (failed) return <Alert severity="error">{t('admin.ban.load_error')}</Alert>;
        if (!info) return <Typography color="text.secondary">{t('admin.ban.loading')}</Typography>;
        if (info.forbidden) return <Alert severity="warning">{info.forbidden}</Alert>;
        return (
            <Stack spacing={2}>
                <Typography variant="body2">
                    {counts.length
                        ? counts.map(([key, count]) => `${t(`admin.ban.counts.${key}`)}: ${count}`).join(' · ')
                        : t('admin.ban.no_content')}
                </Typography>

                <TextField
                    fullWidth
                    multiline
                    minRows={2}
                    required
                    label={t('admin.users.ban_reason')}
                    value={reason}
                    inputProps={{ maxLength: 500 }}
                    onChange={(e) => setReason(e.target.value)}
                />
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                    {REASON_TEMPLATES.map((key) => (
                        <Chip
                            key={key}
                            size="small"
                            variant="outlined"
                            label={t(`admin.ban.reasons.${key}`)}
                            onClick={() => setReason(t(`admin.ban.reasons.${key}`))}
                        />
                    ))}
                </Stack>

                <RadioGroup
                    aria-label={t('admin.ban.content_label')}
                    value={mode}
                    onChange={(e) => {
                        setMode(e.target.value as BanContentMode);
                        setConfirmed(false);
                    }}
                >
                    {MODES.filter((item) => !item.needsDeleteRight || info.canDelete).map((item) => (
                        <FormControlLabel
                            key={item.mode}
                            value={item.mode}
                            control={<Radio size="small" />}
                            label={
                                <>
                                    {t(`admin.ban.modes.${item.mode}`)}
                                    <Typography variant="caption" color="text.secondary" display="block">
                                        {t(`admin.ban.modes.${item.mode}_hint`)}
                                    </Typography>
                                </>
                            }
                        />
                    ))}
                </RadioGroup>

                {mode === 'delete' ? (
                    <FormControlLabel
                        control={<Checkbox checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} />}
                        label={t('admin.ban.delete_confirm')}
                    />
                ) : null}
            </Stack>
        );
    };

    return (
        <Dialog open onClose={onClose} fullWidth maxWidth="sm">
            <DialogTitle>
                {t(info?.user.banned ? 'admin.ban.title_banned' : 'admin.ban.title', {
                    email: info?.user.email || '…',
                    interpolation: { escapeValue: false },
                })}
            </DialogTitle>
            <DialogContent>{renderBody()}</DialogContent>
            <DialogActions>
                <Button onClick={onClose}>{t('admin.cancel')}</Button>
                <Button color="error" variant="contained" disabled={!canSubmit} onClick={submit}>
                    {t(info?.user.banned ? 'admin.ban.apply' : 'admin.users.ban')}
                </Button>
            </DialogActions>
        </Dialog>
    );
};
