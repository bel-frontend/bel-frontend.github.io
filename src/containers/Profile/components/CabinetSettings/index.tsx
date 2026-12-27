'use client';
/**
 * Укладка «Налады»: падпіска на рассылку і (толькі для адміна) ручная рассылка навін.
 * Перанесена з ранейшага /profile без змен паводзін.
 */
import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Box, Button, Checkbox, FormControlLabel, Stack, Typography } from '@mui/material';
import { useTranslation } from '@/modules/i18next';
import {
    addSubscribeRequest,
    deleteSubscribeRequest,
    getSubscribeRequest,
    getSubsribtionStatusSelector,
} from '@/modules/user';
import { useGetNews } from '@/modules/news';
import { getCurrentUserSelector } from '@/modules/auth';
import { UserInterface } from '@/modules/auth/types/user';
import { checkPermission } from '@/utils/permissions';
import { USER_ROLES } from '@/constants/users';
import type { CabinetTabProps } from '../../tabs';

export const CabinetSettings = (_props: CabinetTabProps) => {
    const { t } = useTranslation();
    const dispatch = useDispatch();
    const currentUser: UserInterface = useSelector(getCurrentUserSelector);
    const isAdmin = checkPermission(currentUser, [USER_ROLES.ADMIN, USER_ROLES.SUPERADMIN]);
    const { getOpenAiNews, getGeminiNews, isLoadingGeminiNews, isLoadingOpenAiNews } = useGetNews();

    const { enabled: subscribed = false } =
        useSelector<any, { enabled: boolean } | undefined>(getSubsribtionStatusSelector) ?? {};

    React.useEffect(() => {
        dispatch(getSubscribeRequest());
    }, [dispatch]);

    const toggleSubscribe = () =>
        dispatch(
            (subscribed ? deleteSubscribeRequest : addSubscribeRequest)(
                {},
                { onSuccess: () => dispatch(getSubscribeRequest()) },
            ),
        );

    return (
        <Stack spacing={3} sx={{ maxWidth: 640 }}>
            <Box>
                <FormControlLabel
                    control={<Checkbox checked={subscribed} onChange={toggleSubscribe} />}
                    label={t('profile.subscribe_news')}
                />
                <Typography variant="body2">{t('profile.subscribe_description')}</Typography>
            </Box>

            {isAdmin ? (
                <Stack spacing={1} sx={{ maxWidth: 320 }}>
                    <Button onClick={getOpenAiNews} disabled={isLoadingOpenAiNews}>
                        {isLoadingOpenAiNews ? t('profile.loading') : t('profile.send_openai_news')}
                    </Button>
                    <Button onClick={getGeminiNews} disabled={isLoadingGeminiNews}>
                        {isLoadingGeminiNews ? t('profile.loading') : t('profile.send_gemini_news')}
                    </Button>
                </Stack>
            ) : null}
        </Stack>
    );
};
