'use client';
import React from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import moment from 'moment';

import { MD, EditLink } from '@/components';
import { PixelIcon, Win, retro as r } from '@/components/Retro';
import { ArticleInterface } from '@/modules/artickles/types/article';
import { getReadingMinutes, stripMarkdown } from '@/modules/artickles/preview';
import { useTranslation } from '@/modules/i18next';
import { useDispatch, useSelector } from 'react-redux';
import { USER_ROLES } from '@/constants/users';
import { getCurrentUserSelector } from '@/modules/auth';
import { addArticleViewRequest, authorHref, shouldCountView } from '@/modules/authors';
import { checkPermission } from '@/utils/permissions';

import Error from '../Error';
import { Comments } from '../Comments';
import { Reader } from '../Reader';
import readerStyle from '../Reader/style.module.scss';
import { ArticleLikeBar } from './ArticleLikeBar';
import style from './style.module.scss';

// код мадэрацыі патрэбны толькі адмінам, таму ў бандл старонкі не трапляе (ART-13)
const ArticleAdminActions = dynamic(() => import('@/containers/Admin/ArticleAdminActions'), { ssr: false });

const initials = (name = '') =>
    name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join('') || '?';

const parseTags = (tags?: string[] | string) =>
    (Array.isArray(tags) ? tags : String(tags || '').split(','))
        .map((tag) => tag.trim())
        .filter(Boolean);

/** Старонка артыкула ў акне «Чытанка» */
const Article = ({ article, toolbarExtra }: { article: ArticleInterface; toolbarExtra?: React.ReactNode }) => {
    const { t } = useTranslation();
    const dispatch = useDispatch();
    const currentUser: any = useSelector(getCurrentUserSelector);
    const articleId = article?.id;
    const isPublished = Boolean(article?.meta?.isActive && !article?.meta?.isBlocked);
    // прагляд — раз за сесію; бэкэнд не лічыць чарнавікі і прагляды самога аўтара (AR-9)
    React.useEffect(() => {
        if (articleId && isPublished && shouldCountView(articleId)) {
            dispatch(addArticleViewRequest({ id: articleId }));
        }
    }, [articleId, isPublished, dispatch]);

    if (!article) {
        return null;
    }

    const { meta, id, content = '', likes = 0 } = article;
    const title = meta?.title || '';
    const authorId = article.user_id || meta?.user_id;
    const canModerate =
        checkPermission(currentUser, [USER_ROLES.ADMIN, USER_ROLES.SUPERADMIN]) &&
        Boolean(authorId) &&
        authorId !== currentUser?.user_id;
    const minutes = getReadingMinutes(content);
    // Анонс паказваем, толькі калі ён не паўтарае назву і пачатак тэксту
    const description = (meta?.description || '').trim();
    const lead =
        description && description !== title && !stripMarkdown(content).slice(0, 600).includes(description.slice(0, 60))
            ? description
            : '';
    const date = meta?.dateArticle ? moment(meta.dateArticle) : null;
    const tags = parseTags(meta?.tags);
    // профіль аўтара (bf_backend AR-11): спасылка на /author/[slug] і аватар
    const byline = meta?.authorProfile;
    const authorName = byline?.displayName || meta?.author || '';
    const authorLink = byline?.slug ? <Link href={authorHref(byline.slug)}>{authorName}</Link> : authorName;

    return (
        <Reader
            title={title}
            minutes={minutes}
            contentKey={content}
            toolbarExtra={
                <>
                    {toolbarExtra ?? <EditLink id={id} meta={meta} />}
                    {canModerate ? (
                        <ArticleAdminActions
                            articleId={id}
                            authorId={authorId}
                            title={title}
                            isBlocked={meta?.isBlocked}
                            currentUserRole={currentUser?.role}
                        />
                    ) : null}
                </>
            }
            after={
                <>
                    <Win as="div" titleAs="div" icon="chat" title={t('retro.guestbook')} active={false}>
                        <div className={style.guestbook}>
                            <Comments articleId={id} articleAuthorId={authorId} />
                        </div>
                    </Win>
                </>
            }
        >
            <nav className={readerStyle.crumbs} aria-label={t('retro.breadcrumbs')}>
                <Link href="/">Bel-Geek</Link>
                <span aria-hidden="true">›</span>
                <Link href="/#articles">{t('nav.articles')}</Link>
                <span aria-hidden="true">›</span>
                <span>{title}</span>
            </nav>

            <h1 className={readerStyle.title}>{title}</h1>
            {lead ? <p className={readerStyle.lead}>{lead}</p> : null}

            <div className={readerStyle.byline}>
                {byline?.avatar ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img className={readerStyle.ava} src={byline.avatar} alt="" />
                ) : (
                    <span className={readerStyle.ava} aria-hidden="true">
                        {initials(authorName)}
                    </span>
                )}
                <b>{authorLink}</b>
                {date ? <time dateTime={date.toISOString()}>{date.format('DD.MM.YYYY')}</time> : null}
                <span>{t('retro.read_time', { count: minutes })}</span>
                {likes ? <span>♥ {likes}</span> : null}
                {tags.length ? (
                    <span className={readerStyle.tags}>
                        {tags.map((tag) => (
                            <Link key={tag} href={`/?tags=${encodeURIComponent(tag)}#articles`}>
                                {tag}
                            </Link>
                        ))}
                    </span>
                ) : null}
            </div>

            <MD className={style.MD_view}>{content}</MD>

            <ArticleLikeBar articleId={id} likesCount={likes} />

            <div className={`${r.raised} ${readerStyle.props}`}>
                <PixelIcon name="info" size={40} />
                <div>
                    <b>{t('retro.properties')}</b>
                    <p>
                        {t('retro.prop_author')}: {authorLink}
                        {date ? (
                            <>
                                <br />
                                {t('retro.prop_date')}: {date.format('DD.MM.YYYY')}
                            </>
                        ) : null}
                        <br />
                        {t('retro.prop_size', { count: content.length })}
                    </p>
                    <div className={readerStyle.actions}>
                        <Error artickleId={id} />
                        <Link className={r.btn} href="/editor/add">
                            ✎ {t('footer.become_author')}
                        </Link>
                    </div>
                </div>
            </div>
        </Reader>
    );
};

export default Article;
