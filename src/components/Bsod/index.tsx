'use client';
import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslation } from '@/modules/i18next';

import style from './style.module.scss';

/** Старонка 404 — «сіні экран»: любая клавіша вяртае на галоўную */
export const Bsod = () => {
    const { t } = useTranslation();
    const router = useRouter();

    React.useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Tab' || event.metaKey || event.ctrlKey || event.altKey) {
                return;
            }
            router.push('/');
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [router]);

    return (
        <main id="main" className={style.bsod}>
            <div>
                <p className={style.head}>Bel-Geek</p>
                <p>{t('retro.bsod_text')}</p>
                <p>* {t('retro.bsod_hint_search')}</p>
                <p>* {t('retro.bsod_hint_key')}</p>
                <p className={style.code}>404 : 0E : BEL-GEEK : NOT_FOUND</p>
                <p>
                    <Link href="/">{t('retro.bsod_home')}</Link>
                    <span className={style.blink} aria-hidden="true">
                        _
                    </span>
                </p>
            </div>
        </main>
    );
};
