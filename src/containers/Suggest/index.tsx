'use client';
import React from 'react';
import Link from 'next/link';
import { useDispatch, useSelector } from 'react-redux';

import { Win, retro as r } from '@/components/Retro';
import { currentUserIsAuth } from '@/modules/auth';
import { useTranslation } from '@/modules/i18next';

import {
    SUGGEST_KINDS,
    SuggestField,
    SuggestKindId,
    emptyValues,
    findSuggestKind,
    visibleFields,
} from './kinds';
import style from './style.module.scss';

const Field = ({
    field: { labelKey, options, multiline, wide, placeholder, props },
    value,
    onChange,
}: {
    field: SuggestField;
    value: string;
    onChange: (value: string) => void;
}) => {
    const { t }: { t: any } = useTranslation();
    const common = {
        className: r.input,
        value,
        onChange: (event: { target: { value: string } }) =>
            onChange(event.target.value),
    };
    return (
        <label className={wide ? style.wide : undefined}>
            <span>
                {t(labelKey)}
                {props?.required ? ' *' : ''}
            </span>
            {options ? (
                <select {...common}>
                    {options.map(({ id, label }) => (
                        <option key={id} value={id}>
                            {label}
                        </option>
                    ))}
                </select>
            ) : multiline ? (
                <textarea {...common} rows={3} maxLength={props?.maxLength} />
            ) : (
                <input {...common} {...props} placeholder={placeholder} />
            )}
        </label>
    );
};

/** «Прапанаваць»: зарэгістраваны карыстальнік дасылае відэа або пераклад, публікуе адмін */
export const SuggestForm = ({ kind: initial }: { kind: SuggestKindId }) => {
    const { t }: { t: any } = useTranslation();
    const dispatch = useDispatch();
    const isAuth = useSelector(currentUserIsAuth);

    const [open, setOpen] = React.useState(false);
    const [kindId, setKindId] = React.useState(initial);
    const kind = findSuggestKind(kindId);
    const [values, setValues] = React.useState(() => emptyValues(kind));
    const fields = visibleFields(kind, values);
    const [busy, setBusy] = React.useState(false);
    const [notice, setNotice] = React.useState<{
        error: boolean;
        text: string;
    } | null>(null);

    const changeKind = (id: SuggestKindId) => {
        setKindId(id);
        // спасылку і назву пакідаем: чалавек мог спачатку памыліцца з выбарам
        setValues((prev) => ({
            ...emptyValues(findSuggestKind(id)),
            url: prev.url,
            title: prev.title,
        }));
        setNotice(null);
    };

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        setBusy(true);
        setNotice(null);
        const payload = {
            ...emptyValues(kind),
            ...Object.fromEntries(
                fields.map(({ key }) => [key, values[key]]),
            ),
        };
        dispatch(
            kind.request(payload, {
                onSuccess: () => {
                    setBusy(false);
                    setValues(emptyValues(kind));
                    setNotice({ error: false, text: t('suggest.sent') });
                    return true;
                },
                onFailure: (error: any) => {
                    setBusy(false);
                    setNotice({
                        error: true,
                        text:
                            error?.response?.data?.error || t('suggest.error'),
                    });
                    return true;
                },
            }),
        );
    };

    if (!open) {
        return (
            <div>
                <button
                    type="button"
                    className={`${r.btn} ${r.btnDefault}`}
                    onClick={() => setOpen(true)}
                >
                    {t(`suggest.open.${initial}`)}
                </button>
            </div>
        );
    }

    return (
        <Win
            icon="video"
            title={t('suggest.title')}
            body="face"
            className={style.win}
            onClose={() => setOpen(false)}
        >
            {isAuth ? (
                <form className={style.form} onSubmit={submit}>
                    <fieldset className={`${style.wide} ${style.kinds}`}>
                        <legend>{t('suggest.kind')}</legend>
                        {SUGGEST_KINDS.map(({ id }) => (
                            <label key={id}>
                                <input
                                    type="radio"
                                    name="suggest-kind"
                                    checked={kindId === id}
                                    onChange={() => changeKind(id)}
                                />
                                {t(`suggest.kinds.${id}`)}
                            </label>
                        ))}
                    </fieldset>
                    <p className={style.wide}>
                        {t(`suggest.hints.${kindId}`)}{' '}
                        {t('suggest.author_hint')}
                    </p>
                    {fields.map((field) => (
                        <Field
                            key={field.key}
                            field={field}
                            value={values[field.key] ?? ''}
                            onChange={(value) =>
                                setValues((prev) => ({
                                    ...prev,
                                    [field.key]: value,
                                }))
                            }
                        />
                    ))}
                    {notice ? (
                        <p
                            role={notice.error ? 'alert' : 'status'}
                            className={`${style.wide} ${
                                notice.error ? style.error : ''
                            }`}
                        >
                            {notice.text}
                        </p>
                    ) : null}
                    <div className={style.wide}>
                        <button
                            type="submit"
                            className={`${r.btn} ${r.btnDefault}`}
                            disabled={busy}
                        >
                            {t('suggest.send')}
                        </button>
                    </div>
                </form>
            ) : (
                <div className={style.guest}>
                    <p>{t('suggest.login_hint')}</p>
                    <Link className={`${r.btn} ${r.btnDefault}`} href="/login">
                        {t('suggest.login')}
                    </Link>
                </div>
            )}
        </Win>
    );
};
