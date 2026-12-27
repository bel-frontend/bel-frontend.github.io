'use client';
import React, { memo, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useTranslation } from '@/modules/i18next';
import { toHttps } from '@/utils/toHttps';
import { remarkSpoilers } from './remarkSpoilers';
import { CodeBlock } from './CodeBlock';
import { Popup } from '../Popup';
import style from './style.module.scss';

const Mermaid = dynamic(
    () => import('./Mermaid').then((m) => m.Mermaid),
    { ssr: false },
);

export const MD = memo(({ children, className = '' }: any) => {
    const { t } = useTranslation();
    const [imageModal, setImageModal] = useState<{
        isOpen: boolean;
        src: string;
        alt: string;
    }>({
        isOpen: false,
        src: '',
        alt: '',
    });

    const handleImageClick = (src: string, alt: string) => {
        setImageModal({
            isOpen: true,
            src,
            alt,
        });
    };

    const handleCloseModal = () => {
        setImageModal({
            isOpen: false,
            src: '',
            alt: '',
        });
    };

    const components = useMemo(
        () => ({
            code({ node, inline, className, children, ...props }: any) {
                const match = /language-(\w+)/.exec(className || '');
                const language = match ? match[1] : 'text';
                const codeString = String(children).replace(/\n$/, '');

                if (!inline && language === 'mermaid') {
                    return <Mermaid code={codeString} />;
                }

                return !inline ? (
                    <CodeBlock language={language}>{codeString}</CodeBlock>
                ) : (
                    <code className={style.inlineCode} {...props}>
                        {children}
                    </code>
                );
            },
            a({ children, href, ...props }: any) {
                return (
                    <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        {...props}
                    >
                        {children}
                    </a>
                );
            },
            img({ node, src: rawSrc = '', alt, ...props }: any) {
                const src = toHttps(rawSrc);

                return (
                    <img
                        src={src}
                        alt={alt}
                        {...props}
                        className={style.clickableImage}
                        onClick={() => handleImageClick(src, alt || '')}
                        style={{ cursor: 'pointer' }}
                    />
                );
            },
        }),
        [],
    );

    return (
        <>
            <ReactMarkdown
                className={[style.container, className].join(' ')}
                remarkPlugins={[
                    remarkGfm,
                    [remarkSpoilers, { label: t('article.spoiler') }],
                ]}
                components={components}
            >
                {children}
            </ReactMarkdown>

            <Popup
                showPopup={imageModal.isOpen}
                onCancel={handleCloseModal}
                onClear={handleCloseModal}
                showClear={true}
                showSubmit={false}
                showCancel={false}
                className={style.imageModal}
                classes={{
                    dataContainer: style.imageModalContent,
                    root: style.imageModalRoot,
                    clear: style.imageModalClear,
                    clearButton: style.imageModalClearButton,
                }}
            >
                <img
                    src={imageModal.src}
                    alt={imageModal.alt}
                    className={style.modalImage}
                />
            </Popup>
        </>
    );
});

MD.displayName = 'MD';
