'use client';
import React from 'react';
import { useDispatch } from 'react-redux';
import { Button } from '@mui/material';

import { uploadImageForArticleRequest } from '@/modules/files';

interface Props {
    label: string;
    disabled?: boolean;
    onUploaded: (url: string) => void;
    onError: (message: string) => void;
}

/** Кнопка «Загрузіць»: файл ідзе ў сховішча сайта, назад вяртаецца яго адрас */
export const ImageUploadButton = ({
    label,
    disabled,
    onUploaded,
    onError,
}: Props) => {
    const dispatch = useDispatch();
    const [busy, setBusy] = React.useState(false);

    const upload = (file?: File) => {
        if (!file) return;
        const data = new FormData();
        data.append('image', file);
        data.append('artickle_id', '');
        setBusy(true);
        dispatch(
            uploadImageForArticleRequest(
                { data },
                {
                    onSuccess: (response: any) => {
                        setBusy(false);
                        if (response?.data?.url) onUploaded(response.data.url);
                        return true;
                    },
                    onFailure: (error: any) => {
                        setBusy(false);
                        onError(
                            error?.response?.data?.error ||
                                error?.message ||
                                '',
                        );
                        return true;
                    },
                },
            ),
        );
    };

    return (
        <Button component="label" disabled={disabled || busy}>
            {label}
            <input
                hidden
                type="file"
                accept="image/*"
                onChange={(event) => {
                    upload(event.target.files?.[0]);
                    event.target.value = '';
                }}
            />
        </Button>
    );
};
