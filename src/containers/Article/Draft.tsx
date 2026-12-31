'use client';
import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from '@/modules/i18next';

import { ArticleInterface } from '@/modules/artickles/types/article';
import { EditLink } from '@/components';
import { Bsod } from '@/components/Bsod';
import { retro as r } from '@/components/Retro';
import {
    getArtickleByIdRequest,
    getArtickleSelector,
} from '@/modules/artickles';
import ArticleView from './components/Article';

const Draft = ({
    match: {
        params: { id },
    },
}: {
    match: { params: { id: string } };
}) => {
    const dispatch = useDispatch();
    const article: ArticleInterface = useSelector(getArtickleSelector);
    const { t } = useTranslation();

    const [failed, setFailed] = React.useState(false);

    React.useEffect(() => {
        setFailed(false);
        dispatch(getArtickleByIdRequest({ id }, { onFailure: () => setFailed(true) }));
    }, [dispatch, id]);

    if (failed) return <Bsod />;

    // да адказу ў сторы пуста або ляжыць папярэдні артыкул
    return article?.id === id ? (
        <ArticleView
            article={article}
            toolbarExtra={
                <>
                    <span className={r.note} style={{ padding: '2px 8px' }}>
                        {article?.isBlocked ? t('moderation.blocked_chip') : t('article.draft_chip')}
                    </span>
                    <EditLink id={id} meta={article?.meta} />
                </>
            }
        />
    ) : null;
};

export default Draft;
