/**
 * Рэестр таго, што можна прапанаваць: відэа або пераклад. Форма малюецца з гэтага апісання.
 * Новы від = радок тут і тэксты `suggest.kinds.<id>` / `suggest.hints.<id>` у locales.json.
 */
import type { InputHTMLAttributes } from 'react';

import { suggestVideoRequest } from '@/modules/media';
import { MEDIA_TOPIC_LIST } from '@/modules/media/api';
import {
    TRANSLATION_LIMITS,
    suggestTranslationRequest,
} from '@/modules/translations';
import {
    TRANSLATION_TYPES,
    TRANSLATION_VOICES,
    isSerial,
} from '@/modules/translations/catalog';

export type SuggestKindId = 'video' | 'translation';

export interface SuggestField {
    key: string;
    labelKey: string;
    /** Спіс значэнняў: поле — select, першае значэнне выбранае */
    options?: { id: string; label: string }[];
    multiline?: boolean;
    /** Поле патрэбнае не заўсёды. Схаванае адпраўляецца пустым */
    showIf?: (values: Record<string, string>) => boolean;
    placeholder?: string;
    /** На ўсю шырыню формы */
    wide?: boolean;
    props?: Pick<
        InputHTMLAttributes<HTMLInputElement>,
        'type' | 'required' | 'inputMode' | 'pattern' | 'maxLength'
    >;
}

export interface SuggestKind {
    id: SuggestKindId;
    request: (data: any, callbacks: any) => any;
    fields: SuggestField[];
}

const URL_PROPS = {
    type: 'url',
    required: true,
    maxLength: TRANSLATION_LIMITS.url,
};

export const SUGGEST_KINDS: SuggestKind[] = [
    {
        id: 'video',
        request: suggestVideoRequest,
        fields: [
            {
                key: 'url',
                labelKey: 'suggest.fields.video_url',
                wide: true,
                props: URL_PROPS,
            },
            {
                key: 'title',
                labelKey: 'suggest.fields.video_title',
                props: { maxLength: 160 },
            },
            {
                key: 'topic',
                labelKey: 'suggest.fields.topic',
                options: MEDIA_TOPIC_LIST,
            },
        ],
    },
    {
        id: 'translation',
        request: suggestTranslationRequest,
        fields: [
            {
                key: 'type',
                labelKey: 'translations.fields.type',
                options: TRANSLATION_TYPES,
            },
            {
                key: 'voice',
                labelKey: 'translations.fields.voice',
                options: TRANSLATION_VOICES,
            },
            {
                key: 'title',
                labelKey: 'translations.fields.title',
                props: { required: true, maxLength: TRANSLATION_LIMITS.title },
            },
            {
                key: 'originalTitle',
                labelKey: 'translations.fields.originalTitle',
                props: { maxLength: TRANSLATION_LIMITS.originalTitle },
            },
            {
                key: 'season',
                labelKey: 'translations.fields.season',
                showIf: ({ type }) => isSerial(type),
                props: {
                    inputMode: 'numeric',
                    pattern: '[0-9]{1,3}',
                    maxLength: TRANSLATION_LIMITS.season,
                },
            },
            {
                key: 'episodes',
                labelKey: 'translations.fields.episodes',
                showIf: ({ type }) => isSerial(type),
                placeholder: '1–8',
                props: { maxLength: TRANSLATION_LIMITS.episodes },
            },
            {
                key: 'year',
                labelKey: 'translations.fields.year',
                props: {
                    inputMode: 'numeric',
                    pattern: '[0-9]{4}',
                    maxLength: 4,
                },
            },
            {
                key: 'team',
                labelKey: 'translations.fields.team',
                wide: true,
                props: { required: true, maxLength: TRANSLATION_LIMITS.team },
            },
            {
                key: 'url',
                labelKey: 'translations.fields.url',
                wide: true,
                props: URL_PROPS,
            },
            {
                key: 'description',
                labelKey: 'translations.fields.description',
                multiline: true,
                wide: true,
                props: { maxLength: TRANSLATION_LIMITS.description },
            },
        ],
    },
];

export const findSuggestKind = (id: SuggestKindId) =>
    SUGGEST_KINDS.find((kind) => kind.id === id) ?? SUGGEST_KINDS[0];

export const emptyValues = ({ fields }: SuggestKind): Record<string, string> =>
    Object.fromEntries(
        fields.map(({ key, options }) => [key, options?.[0].id ?? '']),
    );

export const visibleFields = (
    { fields }: SuggestKind,
    values: Record<string, string>,
) => fields.filter(({ showIf }) => !showIf || showIf(values));
