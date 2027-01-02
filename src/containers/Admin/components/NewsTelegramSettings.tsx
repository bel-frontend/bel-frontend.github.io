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
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import { useTranslation } from '@/modules/i18next';
import { NewsTelegramBot } from './NewsTelegramBot';
import { saveNewsTelegramRequest, TelegramSettings, TelegramStatus } from '@/modules/admin';

export interface NewsTelegramSettingsProps {
    status: TelegramStatus;
    onChange: (status: TelegramStatus) => void;
    onClose: () => void;
}

/** Бот, каналы і значэнні па змаўчанні для паста (NEWS-A8) */
export const NewsTelegramSettings = ({ status, onChange, onClose }: NewsTelegramSettingsProps) => {
    const { t }: { t: any } = useTranslation();
    const dispatch = useDispatch();
    const [form, setForm] = React.useState<TelegramSettings>(status.settings);
    const [input, setInput] = React.useState('');
    const [busy, setBusy] = React.useState(false);
    const [notice, setNotice] = React.useState<{ severity: 'success' | 'error'; text: string } | null>(null);

    const patch = (changes: Partial<TelegramSettings>) => {
        setNotice(null);
        setForm((current) => ({ ...current, ...changes }));
    };

    const save = (newChannel?: string) => {
        setBusy(true);
        setNotice(null);
        const channels = form.channels.map(({ chatId, selected }) => ({ chatId, selected }));
        dispatch(
            saveNewsTelegramRequest(
                { ...form, channels: newChannel ? [...channels, { chatId: newChannel, selected: true }] : channels },
                {
                    onSuccess: ({ data }: { data: TelegramStatus }) => {
                        setBusy(false);
                        setForm(data.settings);
                        if (newChannel) setInput('');
                        setNotice({ severity: 'success', text: t('admin.telegram.saved') });
                        onChange(data);
                    },
                    onFailure: (error: any) => {
                        setBusy(false);
                        setNotice({
                            severity: 'error',
                            text: error?.response?.data?.message || t('admin.telegram.error'),
                        });
                    },
                },
            ),
        );
    };

    return (
        <Dialog open onClose={onClose} fullWidth maxWidth="sm">
            <DialogTitle>{t('admin.telegram.settings')}</DialogTitle>
            <DialogContent>
                <Stack spacing={2}>
                    <NewsTelegramBot bot={status.bot} onChange={onChange} />

                    <Box component="section">
                        <Typography variant="subtitle1" component="h3">
                            {t('admin.telegram.channels')}
                        </Typography>
                        {status.bot ? (
                            <Typography variant="body2" color="text.secondary">
                                {t('admin.telegram.bot_hint', { bot: status.bot })}
                            </Typography>
                        ) : null}
                        {form.channels.length ? (
                            <Typography variant="body2" color="text.secondary">
                                {t('admin.telegram.selected_hint')}
                            </Typography>
                        ) : (
                            <Typography variant="body2" color="text.secondary">
                                {t('admin.telegram.no_channels')}
                            </Typography>
                        )}
                        {form.channels.map((channel) => (
                            <Box key={channel.chatId} display="flex" alignItems="center" gap={1}>
                                <FormControlLabel
                                    sx={{ flex: 1, minWidth: 0 }}
                                    control={
                                        <Checkbox
                                            checked={channel.selected}
                                            onChange={(event) =>
                                                patch({
                                                    channels: form.channels.map((item) =>
                                                        item.chatId === channel.chatId
                                                            ? { ...item, selected: event.target.checked }
                                                            : item,
                                                    ),
                                                })
                                            }
                                        />
                                    }
                                    label={`${channel.title} (${channel.username ? `@${channel.username}` : channel.chatId})`}
                                />
                                <Button
                                    size="small"
                                    color="error"
                                    disabled={busy}
                                    onClick={() =>
                                        patch({
                                            channels: form.channels.filter((item) => item.chatId !== channel.chatId),
                                        })
                                    }
                                >
                                    {t('admin.telegram.remove')}
                                </Button>
                            </Box>
                        ))}
                        <Box
                            component="form"
                            display="flex"
                            gap={1}
                            mt={1}
                            onSubmit={(event: React.FormEvent) => {
                                event.preventDefault();
                                if (input.trim()) save(input.trim());
                            }}
                        >
                            <TextField
                                size="small"
                                fullWidth
                                label={t('admin.telegram.channel_input')}
                                value={input}
                                disabled={!status.bot}
                                onChange={(event) => setInput(event.target.value)}
                            />
                            <Button
                                type="submit"
                                variant="outlined"
                                disabled={busy || !status.bot || !input.trim()}
                                sx={{ flexShrink: 0 }}
                            >
                                {t('admin.telegram.add')}
                            </Button>
                        </Box>
                    </Box>

                    <Box component="section">
                        <Typography variant="subtitle1" component="h3">
                            {t('admin.telegram.defaults')}
                        </Typography>
                        <FormControlLabel
                            control={
                                <Checkbox
                                    checked={form.withImage}
                                    onChange={(event) => patch({ withImage: event.target.checked })}
                                />
                            }
                            label={t('admin.telegram.with_image')}
                        />
                        <FormControlLabel
                            control={
                                <Checkbox
                                    checked={form.silent}
                                    onChange={(event) => patch({ silent: event.target.checked })}
                                />
                            }
                            label={t('admin.telegram.silent')}
                        />
                        <TextField
                            type="number"
                            size="small"
                            fullWidth
                            sx={{ mt: 1 }}
                            label={t('admin.telegram.queue_interval')}
                            value={form.queueIntervalMin || ''}
                            inputProps={{ min: 5, max: 1440 }}
                            onChange={(event) => patch({ queueIntervalMin: Number(event.target.value) })}
                        />
                        <TextField
                            fullWidth
                            multiline
                            minRows={2}
                            sx={{ mt: 1 }}
                            label={t('admin.telegram.signature')}
                            helperText={t('admin.telegram.text_hint')}
                            value={form.signature}
                            inputProps={{ maxLength: 500 }}
                            onChange={(event) => patch({ signature: event.target.value })}
                        />
                    </Box>

                    {notice ? <Alert severity={notice.severity}>{notice.text}</Alert> : null}
                </Stack>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>{t('admin.telegram.close')}</Button>
                <Button variant="contained" disabled={busy} onClick={() => save()}>
                    {t('admin.telegram.save')}
                </Button>
            </DialogActions>
        </Dialog>
    );
};
