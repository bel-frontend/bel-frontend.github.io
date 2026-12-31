'use client';
import React from 'react';
import { useRouter } from 'next/navigation';
import { useDispatch } from 'react-redux';
import { retro as r } from '@/components/Retro';
import { USER_ROLES } from '@/constants/users';
import { deleteArticleRequest } from '@/modules/artickles';
import { useTranslation } from '@/modules/i18next';
import { BanDialog } from './components/BanDialog';
import { RejectDialog } from './components/RejectDialog';

export interface ArticleAdminActionsProps {
    articleId: string;
    authorId: string;
    title: string;
    isBlocked?: boolean;
    currentUserRole?: string;
}

/** Мадэрацыя прама са старонкі артыкула (ART-A6). Ролю правярае і бэкэнд, тут толькі выгляд */
const ArticleAdminActions = ({ articleId, authorId, title, isBlocked, currentUserRole }: ArticleAdminActionsProps) => {
    const { t }: { t: any } = useTranslation();
    const router = useRouter();
    const dispatch = useDispatch();
    const [dialog, setDialog] = React.useState<'hide' | 'ban' | null>(null);
    const [busy, setBusy] = React.useState(false);

    const close = () => setDialog(null);
    // артыкула на сайце больш няма
    const leave = () => {
        router.replace('/');
        router.refresh();
    };

    const remove = () => {
        if (!window.confirm(t('cabinet.articles.delete_confirm', { title }))) return;
        setBusy(true);
        dispatch(deleteArticleRequest({ id: articleId }, { onSuccess: leave, onFailure: () => setBusy(false) }));
    };

    const button = `${r.btn} ${r.btnSmall}`;

    return (
        <>
            {isBlocked ? null : (
                <button type="button" className={button} onClick={() => setDialog('hide')}>
                    {t('admin.article.hide')}
                </button>
            )}
            {currentUserRole === USER_ROLES.SUPERADMIN ? (
                <button type="button" className={button} disabled={busy} onClick={remove}>
                    {t('admin.article.delete')}
                </button>
            ) : null}
            <button type="button" className={button} onClick={() => setDialog('ban')}>
                {t('admin.article.ban_author')}
            </button>

            {dialog === 'hide' ? <RejectDialog articleId={articleId} onClose={close} onDone={leave} /> : null}
            {dialog === 'ban' ? (
                <BanDialog
                    userId={authorId}
                    onClose={close}
                    onDone={(mode) => (mode === 'keep' ? close() : leave())}
                />
            ) : null}
        </>
    );
};

export default ArticleAdminActions;
