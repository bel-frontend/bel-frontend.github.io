'use client';
import React from 'react';
import { SUPPORT_URL } from '@/constants/navigation';
import { useTranslation } from '@/modules/i18next';
import { PixelIcon, retro as r } from '@/components/Retro';

import style from './style.module.scss';

/** Ключ і тэрмін: схаваная стужка вяртаецца праз 14 дзён */
export const SUPPORT_BAR_KEY = 'support-bar-hidden-until';
export const SUPPORT_BAR_HIDDEN_CLASS = 'support-bar-hidden';
const HIDE_DAYS = 14;

/**
 * Інфа-стужка з напамінам пра падтрымку ўверсе старонкі.
 * Рэндэрыцца на серверы; калі карыстальнік яе схаваў, скрыпт у src/app/layout.tsx
 * да гідратацыі дадае клас на <html>, і стужка не мільгае і не зрушвае старонку.
 */
export const SupportBar = ({ maxWidth }: { maxWidth?: number }) => {
    const { t } = useTranslation();

    const hide = () => {
        try {
            localStorage.setItem(SUPPORT_BAR_KEY, String(Date.now() + HIDE_DAYS * 24 * 60 * 60 * 1000));
        } catch (error) {
            // localStorage недаступны — проста хаваем да перазагрузкі
        }
        document.documentElement.classList.add(SUPPORT_BAR_HIDDEN_CLASS);
    };

    return (
        <aside
            className={style.bar}
            style={maxWidth ? { maxWidth } : undefined}
            data-support-bar
            aria-label={t('footer.support')}
        >
            <PixelIcon name="coffee" />
            <p>
                <b>{t('retro.support_bar_title')}</b> {t('retro.support_bar_text')}
            </p>
            <a
                className={`${r.btn} ${r.btnDefault} ${r.btnSmall}`}
                href={SUPPORT_URL}
                target="_blank"
                rel="noopener noreferrer"
            >
                ☕ {t('retro.support_bar_cta')}
            </a>
            <button type="button" className={`${r.btn} ${r.btnSmall}`} onClick={hide}>
                {t('retro.support_bar_later')}
            </button>
        </aside>
    );
};
