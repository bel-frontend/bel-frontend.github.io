'use client';
import React from 'react';
import '@/styles/index.scss';
import type { Metadata } from 'next';
import { Layout } from '@/containers/layouts/Layout';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/navigation';
import { currentUserIsAuth } from '@/modules/auth';

function LayoutAuth({
    children,
    ...props
}: {
    children: React.ReactNode;
    params: {
        [key: string]: string | string[] | undefined;
    };
}) {
    const router = useRouter();
    const userIsAuth = useSelector(currentUserIsAuth);

    React.useEffect(() => {
        if (!userIsAuth) router.push('/login');
    }, [userIsAuth]);

    return (
        <div style={{ minHeight: '100svh' }}>
            <Layout
                params={{ ...props?.params }}
                styles={{
                    bgColour: 'transparent',
                    minHeight: '100svh',
                }}
                maxWidth="xl"
            >
                {children}
            </Layout>
        </div>
    );
}

export default LayoutAuth;
