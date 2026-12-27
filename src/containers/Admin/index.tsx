'use client';
import React from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/navigation';
import { Box, Tab, Tabs, Typography } from '@mui/material';
import { Card } from '@/components';
import { getCurrentUserSelector } from '@/modules/auth';
import { useTranslation } from '@/modules/i18next';
import { checkPermission } from '@/utils/permissions';
import { USER_ROLES } from '@/constants/users';
import { ADMIN_TABS } from './tabs';

export default function Admin() {
    const { t } = useTranslation();
    const router = useRouter();
    const currentUser: any = useSelector(getCurrentUserSelector);
    const [tab, setTab] = React.useState(ADMIN_TABS[0].key);
    const isLoaded = Boolean(currentUser?.user_id);
    const isAdmin = checkPermission(currentUser, [
        USER_ROLES.ADMIN,
        USER_ROLES.SUPERADMIN,
    ]);

    // backend checks role too, this only hides the page from non-admins
    React.useEffect(() => {
        if (isLoaded && !isAdmin) router.replace('/');
    }, [isLoaded, isAdmin, router]);

    if (!isAdmin) return null;

    const ActiveTab = ADMIN_TABS.find(({ key }) => key === tab)?.Component;

    return (
        <Box>
            <Typography variant="h3" component="h1" fontWeight={700} mb={2}>
                {t('admin.title')}
            </Typography>
            <Card sx={{ height: 'auto', maxWidth: 'calc(100vw - 32px)' }}>
                <Tabs
                    value={tab}
                    onChange={(_, value) => setTab(value)}
                    textColor="secondary"
                    indicatorColor="secondary"
                    variant="scrollable"
                    allowScrollButtonsMobile
                    sx={{ mb: 2 }}
                >
                    {ADMIN_TABS.map(({ key, labelKey }) => (
                        <Tab key={key} value={key} label={t(labelKey)} />
                    ))}
                </Tabs>
                {ActiveTab ? (
                    <ActiveTab
                        currentUserId={currentUser?.user_id}
                        currentUserRole={currentUser?.role}
                    />
                ) : null}
            </Card>
        </Box>
    );
}
