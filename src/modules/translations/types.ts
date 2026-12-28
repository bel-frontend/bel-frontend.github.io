/** Рэліз перакладу (бэкэнд: bf_backend/src/modules/translations) */
export interface Translation {
    _id: string;
    /** id з TRANSLATION_TYPES */
    type: string;
    /** id з TRANSLATION_VOICES */
    voice: string;
    title: string;
    originalTitle?: string;
    year?: number | null;
    season?: number | null;
    /** «5» або «1–8». Пуста — увесь сезон */
    episodes?: string;
    /** Старыя запісы: сезон і серыя тэкстам (гл. `releaseLabel`) */
    release?: string;
    /** Хто пераклаў */
    team: string;
    /** Старонка каманды або сэрвіса */
    url: string;
    cover?: string;
    description: string;
    publishedAt?: string;
}

export type TranslationStatus = 'pending' | 'published' | 'hidden';

/** Поўны запіс — толькі для адмінкі */
export interface AdminTranslation extends Translation {
    status: TranslationStatus;
    suggestedBy?: string;
    createdAt: string;
}

/** Тыя ж абмежаванні, што і на бэкэндзе (`LIMITS`) */
export const TRANSLATION_LIMITS = {
    title: 160,
    originalTitle: 160,
    season: 3,
    episodes: 11,
    team: 80,
    description: 600,
    url: 500,
} as const;
