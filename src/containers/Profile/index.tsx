'use client';
/**
 * Кабінет аўтара (/profile). Укладкі — з рэестра ./tabs.ts, выбраная ўкладка — у адрасе (?tab=…).
 * Аўтар — любы зарэгістраваны карыстальнік (bf_backend authors).
 */
import * as React from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useSelector } from 'react-redux';
import { Box, Tab, Tabs, Typography } from '@mui/material';
import { useTranslation } from '@/modules/i18next';
import { Card } from '@/components';
import { getCurrentUserSelector } from '@/modules/auth';
import { UserInterface } from '@/modules/auth/types/user';
import { CABINET_TABS, CabinetTabId, findCabinetTab } from './tabs';

export default function Profile() {
    const { t } = useTranslation();
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const currentUser: UserInterface = useSelector(getCurrentUserSelector);

    const active = findCabinetTab(searchParams?.get('tab'));
    const openTab = React.useCallback(
        (id: CabinetTabId) => router.replace(`${pathname}?tab=${id}`, { scroll: false }),
        [router, pathname],
    );
    const { Component } = active;

    return (
        <Box sx={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Box>
                <Typography variant="h4" component="h1" fontWeight={700}>
                    {t('cabinet.title')}
                </Typography>
                {currentUser?.email ? (
                    <Typography variant="body2" color="text.secondary">
                        {currentUser.email}
                    </Typography>
                ) : null}
            </Box>
            <Card sx={{ height: 'auto', maxWidth: 'calc(100vw - 32px)' }}>
                <Tabs
                    value={active.id}
                    onChange={(_, id: CabinetTabId) => openTab(id)}
                    textColor="secondary"
                    indicatorColor="secondary"
                    variant="scrollable"
                    allowScrollButtonsMobile
                    sx={{ mb: 2 }}
                >
                    {CABINET_TABS.map((tab) => (
                        <Tab key={tab.id} value={tab.id} label={t(tab.labelKey)} />
                    ))}
                </Tabs>
                <Component openTab={openTab} />
            </Card>
        </Box>
    );
}
