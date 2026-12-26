'use client';
import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from '@/modules/i18next';

import { ArticleInterface } from '@/modules/artickles/types/article';
import { EditLink } from '@/components';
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

    React.useEffect(() => {
        dispatch(getArtickleByIdRequest({ id }));
    }, []);

    return article ? (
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
