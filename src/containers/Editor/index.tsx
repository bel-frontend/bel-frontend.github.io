'use client';
import React, { useRef, useEffect } from 'react';
import classnames from 'classnames';
import { debounce } from 'lodash';
import { useTranslation } from '@/modules/i18next';

import MdEditor from 'react-markdown-editor-lite';

import TextField from '@mui/material/TextField';
import TextareaAutosize from '@mui/material/TextareaAutosize';
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Button from '@mui/material/Button';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import { IconButton, Tooltip, Alert } from '@mui/material';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import ChatIcon from '@mui/icons-material/Chat';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { retro as r } from '@/components/Retro';
import { guardLinkClick, setLeaveGuard } from '@/modules/leaveGuard';

import { USER_ROLES } from '@/constants/users';
import { checkPermission } from '@/utils/permissions';

import { MD, UploadFile } from '@/components';

import { useDispatch, useSelector } from 'react-redux';
import { getMyAuthorProfileRequest, getMyAuthorProfileSelector } from '@/modules/authors';
import { useHooks } from './hooks';
import { AUTOSAVE_STORAGE_KEY, AUTOSAVE_INTERVAL_MS } from './constants';
import { UploadController } from './components/UploadController';
import { EditorChatDrawer } from './components/EditorChatDrawer';
import { usePreviewWindow } from './usePreviewWindow';
import { renderMarkdown } from './renderMarkdown';
import './components/SpoilerButton';

import 'react-markdown-editor-lite/lib/index.css';
import style from './style.module.scss';
import { Save } from '@mui/icons-material';

const Editor = ({ params: { id } }: { params: { id: number | string } }) => {
    const history = useRouter();
    const button = useRef<HTMLButtonElement>(null);
    const { t } = useTranslation();
    const {
        handleSubmit,
        values,
        touched,
        handleChange,
        errors,
        currentUser,
        artickleData,
        setFieldValue,
        isAdd,
        onImageUpload,
        urls,
        onDelete,
        onCancel,
        deleteArticle,
        saveUpdates,
        isValid,
        conflictDetected,
        dismissConflict,
        loadServerVersion,
        moderation,
        hasUnsavedChanges,
    } = useHooks({ history, id });

    // Папярэджанне пры выхадзе з незахаванымі зменамі: кнопкі сайта і закрыццё ўкладкі
    useEffect(() => {
        const removeGuard = setLeaveGuard(
            () => !hasUnsavedChanges() || window.confirm(t('retro.leave_confirm')),
        );
        const onBeforeUnload = (event: BeforeUnloadEvent) => {
            if (hasUnsavedChanges()) {
                event.preventDefault();
                event.returnValue = '';
            }
        };
        window.addEventListener('beforeunload', onBeforeUnload);
        return () => {
            removeGuard();
            window.removeEventListener('beforeunload', onBeforeUnload);
        };
    }, [hasUnsavedChanges, t]);

    // Псеўданім з профілю аўтара: бэкэнд усё роўна падставіць яго (AR-10), тут толькі паказваем.
    // Чужы артыкул (правіць SUPERADMIN) — пакідаем імя ўладальніка.
    const dispatch = useDispatch();
    const authorProfile = useSelector<any, { profile?: { displayName?: string } | null } | undefined>(
        getMyAuthorProfileSelector,
    );
    useEffect(() => {
        dispatch(getMyAuthorProfileRequest());
    }, [dispatch]);
    const ownArticle = isAdd || artickleData?.meta?.user_id === currentUser?.user_id;
    const pseudonym = ownArticle ? authorProfile?.profile?.displayName : undefined;
    useEffect(() => {
        if (pseudonym && values.author !== pseudonym) setFieldValue('author', pseudonym);
    }, [pseudonym, values.author, setFieldValue]);

    const [mode, setMode] = React.useState('0');
    const [isChatOpen, setIsChatOpen] = React.useState(false);
    const isAdmin = checkPermission(currentUser, [
        USER_ROLES.ADMIN,
        USER_ROLES.SUPERADMIN,
    ]);
    const [previewContent, setPreviewContent] = React.useState(values.content);

    const spoilerLabel = t('article.spoiler');

    // Preview window hook
    const { openPreviewWindow, isPreviewWindowOpen } = usePreviewWindow({
        previewContent,
        spoilerLabel,
        title: t('editor.preview_window_title'),
    });

    // Debounced update function
    const updatePreviewContent = React.useMemo(
        () =>
            debounce((content: string) => {
                setPreviewContent(content);
            }, 500),
        [],
    );

    useEffect(() => {
        updatePreviewContent(values.content);
        return () => {
            updatePreviewContent.cancel();
        };
    }, [values.content, updatePreviewContent]);

    const [autosave, setAutoSave] = React.useState(() => {
        if (typeof window === 'undefined') return true;
        const saved = localStorage.getItem(AUTOSAVE_STORAGE_KEY);
        return saved === null ? true : saved === 'true';
    });

    // Keep a stable ref so the interval never captures a stale saveUpdates closure
    const saveUpdatesRef = React.useRef(saveUpdates);
    React.useEffect(() => {
        saveUpdatesRef.current = saveUpdates;
    }, [saveUpdates]);

    useEffect(() => {
        if (!autosave || isAdd) return;
        const intervalId = setInterval(() => {
            if (!conflictDetected) {
                saveUpdatesRef.current();
            }
        }, AUTOSAVE_INTERVAL_MS);
        return () => clearInterval(intervalId);
    }, [autosave, isAdd, conflictDetected]);

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (
                (event.ctrlKey && event.key === 's') ||
                (event.ctrlKey && event.key === 'ы')
            ) {
                event.preventDefault();
                if (button.current) {
                    button.current.click();
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, []);

    return (
        <Box>
            {/* Выхад з рэдактара: на галоўную, у профіль ці да артыкула */}
            <nav className={style.exitBar} aria-label={t('retro.editor_nav')}>
                <Link className={`${r.btn} ${r.btnSmall}`} href="/" onClick={guardLinkClick}>
                    ← {t('retro.to_home')}
                </Link>
                <Link className={`${r.btn} ${r.btnSmall}`} href="/profile" onClick={guardLinkClick}>
                    {t('retro.my_articles')}
                </Link>
                {!isAdd ? (
                    <Link className={`${r.btn} ${r.btnSmall}`} href={`/article/${id}`} onClick={guardLinkClick}>
                        {t('retro.open_article')}
                    </Link>
                ) : null}
                <span className={style.exitHint}>{t('retro.save_hint')}</span>
            </nav>
            {moderation ? (
                <Alert
                    severity={
                        moderation.status === 'rejected' ? 'error' : 'warning'
                    }
                    sx={{ mb: 2 }}
                >
                    <strong>
                        {moderation.status === 'rejected'
                            ? t('moderation.article_blocked')
                            : t('moderation.article_pending')}
                    </strong>
                    {moderation.reason ? <div>{moderation.reason}</div> : null}
                    <div>{t('moderation.article_review_hint')}</div>
                </Alert>
            ) : null}
            {conflictDetected && !isAdd && (
                <Alert
                    severity="warning"
                    sx={{ mb: 2 }}
                    action={
                        <Box display="flex" gap={1}>
                            <Button
                                color="inherit"
                                size="small"
                                onClick={loadServerVersion}
                            >
                                {t('editor.conflict_load_server')}
                            </Button>
                            <Button
                                color="inherit"
                                size="small"
                                onClick={dismissConflict}
                            >
                                {t('editor.conflict_dismiss')}
                            </Button>
                        </Box>
                    }
                >
                    {t('editor.conflict_warning')}
                </Alert>
            )}
            <Box mb={1}>
                <label
                    htmlFor="exampleFormControlTextarea1"
                    className="form-label"
                >
                    {t('editor.metadata_label')}
                </label>
            </Box>
            <form
                onSubmit={(ev) => {
                    handleSubmit(ev);
                }}
            >
                <Grid container spacing={4}>
                    <Grid item md={10}>
                        <TextField
                            fullWidth
                            id="title"
                            name="title"
                            label={t('editor.title_label')}
                            value={values.title}
                            size="small"
                            onChange={handleChange('title')}
                            error={touched.title && Boolean(errors.title)}
                            helperText={touched.title && errors.title}
                        />
                    </Grid>
                    <Grid item md={2}>
                        <Button
                            variant="contained"
                            color="error"
                            onClick={deleteArticle}
                            disabled={isAdd}
                        >
                            {t('editor.delete_article')}
                        </Button>
                    </Grid>
                    <Grid item md={6}>
                        <TextareaAutosize
                            id="description"
                            name="description"
                            minRows={2}
                            area-label={t('editor.description_placeholder')}
                            placeholder={t('editor.description_placeholder')}
                            value={values.description}
                            onChange={handleChange('description')}
                            className={style.textarea}
                        />
                    </Grid>
                    <Grid item md={6}>
                        <TextField
                            fullWidth
                            id="author"
                            name="author"
                            label={t('editor.author_label')}
                            value={values.author}
                            size="small"
                            onChange={handleChange('author')}
                            disabled={Boolean(pseudonym)}
                            error={touched.author && Boolean(errors.author)}
                            helperText={
                                pseudonym ? (
                                    <Link href="/profile?tab=author">{t('editor.author_from_profile')}</Link>
                                ) : (
                                    (touched.author && errors.author) || (
                                        <Link href="/profile?tab=author">{t('editor.author_set_profile')}</Link>
                                    )
                                )
                            }
                        />
                    </Grid>
                    <Grid item md={6}>
                        <TextField
                            fullWidth
                            id="tags"
                            name="tags"
                            label={t('editor.tags_label')}
                            placeholder={t('editor.tags_placeholder')}
                            value={values.tags}
                            size="small"
                            onChange={handleChange('tags')}
                            error={touched.author && Boolean(errors.tags)}
                            helperText={touched.tags && errors.tags?.toString()}
                        />
                    </Grid>
                    <Grid item md={6}>
                        <TextField
                            fullWidth
                            id="dateArticle"
                            name="dateArticle"
                            label={t('editor.date_label')}
                            type="date"
                            InputLabelProps={{ shrink: true }}
                            value={values.dateArticle}
                            size="small"
                            onChange={handleChange('dateArticle')}
                            error={
                                touched.dateArticle &&
                                Boolean(errors.dateArticle)
                            }
                            helperText={
                                touched.dateArticle && errors.dateArticle
                            }
                        />
                    </Grid>
                    {isAdmin ? (
                        <Grid item md={12}>
                            <FormControl fullWidth size="small">
                                <InputLabel id="lang-label">
                                    {t('editor.lang_label')}
                                </InputLabel>
                                <Select
                                    labelId="lang-label"
                                    id="lang"
                                    name="lang"
                                    value={values.lang}
                                    label={t('editor.lang_label')}
                                    onChange={(e) =>
                                        setFieldValue('lang', e.target.value)
                                    }
                                >
                                    <MenuItem value="be">
                                        {t('editor.lang_belarusian')}
                                    </MenuItem>
                                    <MenuItem value="en">
                                        {t('editor.lang_english')}
                                    </MenuItem>
                                </Select>
                            </FormControl>
                        </Grid>
                    ) : null}
                    <Grid item md={6}>
                        <FormControlLabel
                            control={
                                <Checkbox
                                    checked={values.isActive}
                                    onChange={handleChange('isActive')}
                                />
                            }
                            label={t('editor.visibility_label')}
                        />
                        {isAdmin ? (
                            <FormControlLabel
                                control={
                                    <Checkbox
                                        checked={values.isPinned}
                                        onChange={handleChange('isPinned')}
                                    />
                                }
                                label={t('editor.pin_label')}
                            />
                        ) : null}
                    </Grid>
                    <Grid item md={6}>
                        <UploadController
                            urls={urls}
                            onDelete={({ filename, id }) => {
                                onDelete({ filename, id });
                            }}
                        />

                        <UploadFile
                            disabled={
                                artickleData.user_id !== currentUser.user_id &&
                                !isAdd
                            }
                            maxCount={30}
                            count={urls.length}
                            onChange={(files) => {
                                onImageUpload(files);
                            }}
                        />
                    </Grid>
                    <Grid item md={6}>
                        <Box display="flex" gap={2} alignItems="center">
                            <ToggleButtonGroup
                                color="primary"
                                exclusive
                                value={mode}
                                onChange={(ev, value) => {
                                    setMode(value);
                                }}
                                aria-label="Platform"
                                size="small"
                            >
                                <ToggleButton value="0">
                                    {t('editor.mode_editor')}
                                </ToggleButton>
                                <ToggleButton value="1">
                                    {t('editor.mode_preview')}
                                </ToggleButton>
                                <ToggleButton value="2">
                                    {t('editor.mode_both')}
                                </ToggleButton>
                            </ToggleButtonGroup>
                            <Tooltip title={t('editor.open_preview_window')}>
                                <IconButton
                                    color="primary"
                                    onClick={openPreviewWindow}
                                    size="small"
                                    disabled={
                                        !previewContent || isPreviewWindowOpen
                                    }
                                >
                                    <OpenInNewIcon />
                                </IconButton>
                            </Tooltip>
                        </Box>
                    </Grid>
                    <Grid
                        item
                        md={6}
                        justifyContent={'flex-end'}
                        display={'flex'}
                        gap={8}
                    >
                        <FormControlLabel
                            control={
                                <Checkbox
                                    checked={autosave}
                                    onChange={(ev) => {
                                        setAutoSave(ev.target.checked);
                                        localStorage.setItem(
                                            AUTOSAVE_STORAGE_KEY,
                                            String(ev.target.checked),
                                        );
                                    }}
                                />
                            }
                            label={t('editor.autosave')}
                        />
                        <Tooltip title={t('editor.save_changes_tooltip')}>
                            <Button
                                variant="contained"
                                disabled={!isValid}
                                ref={button}
                                onClick={() => {
                                    saveUpdates();
                                }}
                            >
                                {t('editor.save_changes')}{' '}
                                {!isValid
                                    ? t('editor.fill_required_fields')
                                    : ''}
                            </Button>
                        </Tooltip>
                    </Grid>
                </Grid>
                <Grid container className={style.container} spacing={3}>
                    <Grid
                        item
                        md={mode == '0' ? 12 : 6}
                        className={classnames('mb-3 mt-5')}
                    >
                        <Box sx={{ position: 'sticky', top: '10vh' }}>
                            <Box
                                m={1}
                                sx={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                }}
                            ></Box>
                            {mode == '1' ? null : (
                                <>
                                    <MdEditor
                                        renderHTML={(text) =>
                                            renderMarkdown(text, spoilerLabel)
                                        }
                                        onChange={({ text }) =>
                                            setFieldValue('content', text)
                                        }
                                        value={values.content}
                                        placeholder={''}
                                        style={{
                                            height: '60vh',
                                        }}
                                        view={{
                                            menu: true,
                                            md: true,
                                            html: false,
                                        }}
                                        canView={{
                                            menu: true,
                                            md: true,
                                            html: false,
                                            fullScreen: true,
                                            both: false,
                                            hideMenu: false,
                                        }}
                                    ></MdEditor>
                                    <Box mt={2}>
                                        <Button
                                            sx={{ mr: 4 }}
                                            variant="outlined"
                                            className="mt-5"
                                            color="primary"
                                            onClick={onCancel}
                                        >
                                            {t('editor.cancel')}
                                        </Button>

                                        <Button
                                            disabled={
                                                !isAdd &&
                                                currentUser?.user_id !==
                                                    artickleData?.meta
                                                        ?.user_id &&
                                                currentUser.role !==
                                                    USER_ROLES.SUPERADMIN
                                            }
                                            variant="contained"
                                            className="mt-5"
                                            type="submit"
                                        >
                                            {t('editor.save_and_home')}
                                        </Button>
                                    </Box>
                                </>
                            )}
                        </Box>
                    </Grid>
                    {mode != '0' ? (
                        <Grid
                            item
                            md={mode == '1' ? 12 : 6}
                            className={classnames('mb-3 mt-5')}
                        >
                            <Box
                                sx={{
                                    position: 'sticky',
                                    top: '10vh',
                                    marginLeft: 'auto',
                                    display: 'flex',
                                    justifyContent: 'flex-end',
                                }}
                            >
                                <Tooltip
                                    title={t('editor.save_changes_tooltip')}
                                >
                                    <IconButton
                                        color="secondary"
                                        size="large"
                                        disabled={!isValid}
                                        sx={{
                                            backgroundColor: 'background.paper',
                                            position: 'fixed',
                                            right: 24,
                                            bottom: 204,
                                            zIndex: 4,
                                        }}
                                        onClick={saveUpdates}
                                    >
                                        <Save />
                                    </IconButton>
                                </Tooltip>
                            </Box>
                            {previewContent && <MD>{previewContent}</MD>}
                        </Grid>
                    ) : null}
                </Grid>
            </form>
            <Tooltip title={t('editor.chat_open')}>
                <IconButton
                    color="primary"
                    size="large"
                    sx={{
                        backgroundColor: 'background.paper',
                        position: 'fixed',
                        right: 24,
                        bottom: 152,
                        zIndex: 4,
                    }}
                    onClick={() => setIsChatOpen(true)}
                >
                    <ChatIcon />
                </IconButton>
            </Tooltip>
            <EditorChatDrawer
                open={isChatOpen}
                onClose={() => setIsChatOpen(false)}
            />
        </Box>
    );
};

export default Editor;
