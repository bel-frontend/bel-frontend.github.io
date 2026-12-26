'use client';
import '@/styles/index.scss';
import { Layout } from '@/containers/layouts/Layout';

function LayoutAuth({
    children,
    ...props
}: {
    children: React.ReactNode;
    params: {
        [key: string]: string | string[] | undefined;
    };
}) {
    return <Layout params={{ ...props?.params }}>{children}</Layout>;
}

export default LayoutAuth;
