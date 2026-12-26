'use client';
import React from 'react';
import Link from 'next/link';
import { Container } from '@mui/material';
import { usePathname } from 'next/navigation';

import { Win } from '@/components/Retro';
import { useTranslation } from '@/modules/i18next';

import style from './style.module.scss';

/** Уваход і рэгістрацыя: адно дыялогавае акно пасярэдзіне стала */
const EmptyLayout = ({ children }: any) => {
    const { t } = useTranslation();
    const pathname = usePathname() || '';
    const title = pathname.startsWith('/register') ? t('retro.register_title') : t('retro.login_title');

    return (
        <main id="main" className={style.screen}>
            <Win as="div" titleAs="div" icon="user" title={title} className={style.dialog} bodyClassName={style.paper}>
                <Container maxWidth="xs" sx={{ py: 2 }}>
                    {children}
                </Container>
            </Win>
            <Link className={style.home} href="/">
                ← Bel-Geek
            </Link>
        </main>
    );
};
export default EmptyLayout;
