'use client';
import React, { createElement, Suspense } from 'react';
import { Container, Box } from '@mui/material';

import { Header, Footer } from '@/components';
import { ScrollToTop } from './components/ScrollToTop';
import { useSelector } from 'react-redux';
import { currentUserIsAuth } from '@/modules/auth';
import { getViewport } from '@/modules/viewport';
import { useRouter, usePathname } from 'next/navigation';
import BuyMeACofee from './components/BuyMeACoffe';

export const Layout = ({ children, style = {}, ...props }: any) => {
    const { showHeader = true, showFooter = true, maxWidth = 'md' } = props;

    const userIsAuth = useSelector(currentUserIsAuth);
    const viewPort = useSelector(getViewport);
    const history = useRouter();
    const pathname = usePathname();
    const { isMobile } = viewPort;
    const isHome = pathname === '/';

    return (
        <>
            {showHeader !== false ? (
                <Suspense>
                    <Header
                        isMobile={isMobile}
                        history={history}
                        userIsAuth={userIsAuth}
                    />
                </Suspense>
            ) : null}
            <ScrollToTop viewPort={viewPort} />
            {isHome ? null : (
                <Container maxWidth={maxWidth} sx={{ mt: -1, mb: 2, ...style }}>
                    <Box display={'flex'} justifyContent={'center'}>
                        <BuyMeACofee isMobile={isMobile} />
                    </Box>
                </Container>
            )}
            {/* Галоўная (v2) мае ўласную сетку на ўсю шырыню */}
            <Container
                id="main"
                tabIndex={-1}
                maxWidth={isHome ? false : maxWidth}
                disableGutters={isHome}
                sx={{ minHeight: '80vh', outline: 'none', ...style }}
            >
                {children}
            </Container>
            {showFooter ? <Footer /> : null}
        </>
    );
};
