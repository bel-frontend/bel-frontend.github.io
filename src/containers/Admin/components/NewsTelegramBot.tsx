'use client';
import React from 'react';
import { useDispatch } from 'react-redux';
import { Alert, Box, Button, Link, TextField, Typography } from '@mui/material';
import { useTranslation } from '@/modules/i18next';
import { connectTelegramBotRequest, disconnectTelegramBotRequest, TelegramStatus } from '@/modules/admin';

const STEPS = ['bot_step_1', 'bot_step_2', 'bot_step_3'];

export interface NewsTelegramBotProps {
    bot?: string;
    onChange: (status: TelegramStatus) => void;
}

/** Падключэнне бота па токене. Захаваны токен бэкэнд не аддае, таму поле заўсёды пачынаецца пустым */
export const NewsTelegramBot = ({ bot, onChange }: NewsTelegramBotProps) => {
    const { t }: { t: any } = useTranslation();
    const dispatch = useDispatch();
    const [token, setToken] = React.useState('');
    const [editing, setEditing] = React.useState(false);
    const [busy, setBusy] = React.useState(false);
    const [error, setError] = React.useState('');
    const [warnings, setWarnings] = React.useState<string[]>([]);

    const run = (action: any, payload: any) => {
        setBusy(true);
        setError('');
        setWarnings([]);
        dispatch(
            action(payload, {
                onSuccess: ({ data }: { data: TelegramStatus }) => {
                    setBusy(false);
                    setToken('');
                    setEditing(false);
                    setWarnings(data.warnings || []);
                    onChange(data);
                },
                onFailure: (failure: any) => {
                    setBusy(false);
                    setError(failure?.response?.data?.message || t('admin.telegram.error'));
                },
            }),
        );
    };

    return (
        <Box component="section" display="grid" gap={1}>
            <Typography variant="subtitle1" component="h3">
                {t('admin.telegram.bot')}
            </Typography>

            {bot ? (
                <Box display="flex" alignItems="center" gap={1} flexWrap="wrap">
                    <Typography variant="body2" sx={{ flex: 1 }}>
                        {t('admin.telegram.bot_connected', { bot })}
                    </Typography>
                    <Button size="small" disabled={busy} onClick={() => setEditing((value) => !value)}>
                        {t(editing ? 'admin.cancel' : 'admin.telegram.bot_replace')}
                    </Button>
                    <Button
                        size="small"
                        color="error"
                        disabled={busy}
                        onClick={() => {
                            if (window.confirm(t('admin.telegram.bot_disconnect_confirm', { bot }))) {
                                run(disconnectTelegramBotRequest, {});
                            }
                        }}
                    >
                        {t('admin.telegram.bot_disconnect')}
                    </Button>
                </Box>
            ) : null}

            {!bot || editing ? (
                <>
                    <Typography component="ol" variant="body2" sx={{ m: 0, pl: 2.5 }}>
                        {STEPS.map((key) => (
                            <li key={key}>{t(`admin.telegram.${key}`)}</li>
                        ))}
                    </Typography>
                    <Typography variant="body2">
                        {t('admin.telegram.bot_existing')}{' '}
                        <Link href="https://t.me/BotFather" target="_blank" rel="noopener noreferrer">
                            t.me/BotFather
                        </Link>
                    </Typography>
                    <Box
                        component="form"
                        display="flex"
                        gap={1}
                        onSubmit={(event: React.FormEvent) => {
                            event.preventDefault();
                            if (token.trim()) run(connectTelegramBotRequest, { token: token.trim() });
                        }}
                    >
                        <TextField
                            size="small"
                            fullWidth
                            type="password"
                            label={t('admin.telegram.bot_token')}
                            value={token}
                            // браўзер не павінен прапаноўваць сюды пароль ад сайта
                            inputProps={{ autoComplete: 'new-password', spellCheck: false }}
                            onChange={(event) => setToken(event.target.value)}
                        />
                        <Button
                            type="submit"
                            variant="outlined"
                            disabled={busy || !token.trim()}
                            sx={{ flexShrink: 0 }}
                        >
                            {t('admin.telegram.bot_connect')}
                        </Button>
                    </Box>
                    <Typography variant="caption" color="text.secondary">
                        {t('admin.telegram.bot_secret')}
                    </Typography>
                </>
            ) : null}

            {error ? <Alert severity="error">{error}</Alert> : null}
            {warnings.map((text) => (
                <Alert key={text} severity="warning">
                    {text}
                </Alert>
            ))}
        </Box>
    );
};
