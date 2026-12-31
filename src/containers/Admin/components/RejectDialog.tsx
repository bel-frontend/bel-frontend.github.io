'use client';
import React from 'react';
import { useDispatch } from 'react-redux';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField } from '@mui/material';
import { useTranslation } from '@/modules/i18next';
import { setModerationDecisionRequest } from '@/modules/admin';

interface RejectDialogProps {
    articleId: string;
    initialReason?: string;
    onClose: () => void;
    onDone: () => void;
}

/** Схаваць артыкул з прычынай. Вяртаецца кнопкай «Апублікаваць» ва ўкладцы «Мадэрацыя» */
export const RejectDialog = ({ articleId, initialReason = '', onClose, onDone }: RejectDialogProps) => {
    const { t }: { t: any } = useTranslation();
    const dispatch = useDispatch();
    const [reason, setReason] = React.useState(initialReason);
    const [busy, setBusy] = React.useState(false);

    const submit = () => {
        setBusy(true);
        dispatch(
            setModerationDecisionRequest(
                { id: articleId, decision: 'reject', reason: reason.trim() },
                { onSuccess: onDone, onFailure: () => setBusy(false) },
            ),
        );
    };

    return (
        <Dialog open onClose={onClose} fullWidth maxWidth="sm">
            <DialogTitle>{t('admin.moderation.reject_title')}</DialogTitle>
            <DialogContent>
                <TextField
                    autoFocus
                    fullWidth
                    multiline
                    minRows={2}
                    sx={{ mt: 1 }}
                    label={t('admin.moderation.reject_reason')}
                    value={reason}
                    inputProps={{ maxLength: 1000 }}
                    onChange={(e) => setReason(e.target.value)}
                />
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>{t('admin.cancel')}</Button>
                <Button color="error" variant="contained" disabled={busy} onClick={submit}>
                    {t('admin.moderation.reject')}
                </Button>
            </DialogActions>
        </Dialog>
    );
};
