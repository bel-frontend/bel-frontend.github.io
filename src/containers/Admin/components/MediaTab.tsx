'use client';
import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    Alert,
    Avatar,
    Box,
    Button,
    Checkbox,
    Chip,
    FormControl,
    InputLabel,
    MenuItem,
    Select,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    TextField,
    ToggleButton,
    ToggleButtonGroup,
    Typography,
} from '@mui/material';
import moment from 'moment';

import { useTranslation } from '@/modules/i18next';
import { MediaChannel, MediaPlatform, MediaTopic, MediaVideo } from '@/modules/media/api';
import {
    addMediaChannelRequest,
    addMediaVideoRequest,
    deleteMediaChannelRequest,
    getMediaChannelsRequest,
    getMediaChannelsSelector,
    getMediaStatusRequest,
    getMediaStatusSelector,
    getMediaVideosRequest,
    getMediaVideosSelector,
    syncMediaChannelRequest,
    syncMediaRequest,
    updateMediaChannelRequest,
    updateMediaVideoRequest,
} from '@/modules/admin';

const TOPICS: MediaTopic[] = ['games', 'hardware', 'other'];
type VideoFilter = 'pending' | 'approved' | 'hidden' | 'all';
type Notice = { severity: 'success' | 'error' | 'info'; text: string } | null;

/** Адмінка «Відэа і стрымы»: каналы YouTube/Twitch і чарга відэа */
export const MediaTab = () => {
    const { t }: { t: any } = useTranslation();
    const dispatch = useDispatch();
    const status: { twitch: boolean; youtubeLive: boolean; cron: boolean } | undefined =
        useSelector(getMediaStatusSelector);
    const channels: { items: MediaChannel[] } | undefined = useSelector(getMediaChannelsSelector);
    const videos: { items: MediaVideo[]; total: number; pending: number } | undefined =
        useSelector(getMediaVideosSelector);

    const [notice, setNotice] = React.useState<Notice>(null);
    const [busy, setBusy] = React.useState(false);
    const [filter, setFilter] = React.useState<VideoFilter>('pending');
    const [form, setForm] = React.useState<{ platform: MediaPlatform; input: string; topic: MediaTopic; trusted: boolean }>(
        { platform: 'youtube', input: '', topic: 'games', trusted: true },
    );
    const [videoUrl, setVideoUrl] = React.useState('');

    const loadVideos = React.useCallback(
        () => dispatch(getMediaVideosRequest(filter === 'all' ? { limit: 100 } : { status: filter, limit: 100 })),
        [dispatch, filter],
    );
    const refresh = React.useCallback(() => {
        dispatch(getMediaStatusRequest());
        dispatch(getMediaChannelsRequest());
        loadVideos();
    }, [dispatch, loadVideos]);

    React.useEffect(() => {
        refresh();
    }, [refresh]);

    /** Агульная абгортка запыту: паведамленне + абнаўленне спісаў */
    const run = (action: any, payload: any, onDone?: (data: any) => string) => {
        setBusy(true);
        dispatch(
            action(payload, {
                onSuccess: (data: any) => {
                    setBusy(false);
                    if (onDone) {
                        setNotice({ severity: 'success', text: onDone(data) });
                    }
                    refresh();
                    return true;
                },
                onFailure: (error: any) => {
                    setBusy(false);
                    const message = error?.response?.data?.error || error?.message || '';
                    setNotice({ severity: 'error', text: t('admin.media.error', { message }) });
                    return true;
                },
            }),
        );
    };

    const channelItems = channels?.items || [];
    const videoItems = videos?.items || [];
    const topicLabel = (topic: MediaTopic) => t(`admin.media.topic_${topic}`);

    return (
        <Box display="grid" gap={3}>
            {status && (!status.twitch || !status.youtubeLive || !status.cron) ? (
                <Alert severity="info">
                    {[
                        !status.twitch ? t('admin.media.status_twitch_off') : null,
                        !status.youtubeLive ? t('admin.media.status_youtube_live_off') : null,
                        !status.cron ? t('admin.media.status_cron_off') : null,
                    ]
                        .filter(Boolean)
                        .map((line) => (
                            <div key={line}>{line}</div>
                        ))}
                </Alert>
            ) : null}

            {notice ? (
                <Alert severity={notice.severity} onClose={() => setNotice(null)}>
                    {notice.text}
                </Alert>
            ) : null}

            <Box>
                <Button
                    variant="contained"
                    disabled={busy}
                    onClick={() =>
                        run(syncMediaRequest, { what: 'all' }, (data) =>
                            t('admin.media.sync_done', {
                                added: data?.videos?.added ?? 0,
                                live: (data?.live?.twitch ?? 0) + (data?.live?.youtube ?? 0),
                            }),
                        )
                    }
                >
                    {t('admin.media.sync_now')}
                </Button>
            </Box>

            {/* ---------- Каналы ---------- */}
            <Box component="section" display="grid" gap={1.5}>
                <Typography variant="h6" component="h2">
                    {t('admin.media.channels_title')}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    {t('admin.media.channels_hint')}
                </Typography>

                <Box
                    component="form"
                    display="flex"
                    flexWrap="wrap"
                    gap={1.5}
                    alignItems="center"
                    onSubmit={(event: React.FormEvent) => {
                        event.preventDefault();
                        if (!form.input.trim()) {
                            return;
                        }
                        run(addMediaChannelRequest, form, (data) => {
                            setForm((value) => ({ ...value, input: '' }));
                            return t('admin.media.added', { title: data?.channel?.title || '' });
                        });
                    }}
                >
                    <ToggleButtonGroup
                        size="small"
                        exclusive
                        value={form.platform}
                        onChange={(_, platform) => platform && setForm((value) => ({ ...value, platform }))}
                        aria-label={t('admin.media.platform')}
                    >
                        <ToggleButton value="youtube">YouTube</ToggleButton>
                        <ToggleButton value="twitch">Twitch</ToggleButton>
                    </ToggleButtonGroup>
                    <TextField
                        size="small"
                        label={t('admin.media.channel_input')}
                        placeholder={form.platform === 'youtube' ? 'https://www.youtube.com/@…' : 'https://www.twitch.tv/…'}
                        value={form.input}
                        onChange={(event) => setForm((value) => ({ ...value, input: event.target.value }))}
                        sx={{ minWidth: 280, flex: 1 }}
                    />
                    <TopicSelect
                        label={t('admin.media.topic')}
                        value={form.topic}
                        onChange={(topic) => setForm((value) => ({ ...value, topic }))}
                        topicLabel={topicLabel}
                    />
                    <label>
                        <Checkbox
                            checked={form.trusted}
                            onChange={(event) => setForm((value) => ({ ...value, trusted: event.target.checked }))}
                        />
                        {t('admin.media.trusted')}
                    </label>
                    <Button type="submit" variant="contained" disabled={busy || !form.input.trim()}>
                        {t('admin.media.add')}
                    </Button>
                </Box>

                {channelItems.length ? (
                    <Table size="small">
                        <TableHead>
                            <TableRow>
                                <TableCell />
                                <TableCell>{t('admin.media.platform')}</TableCell>
                                <TableCell>{t('admin.media.topic')}</TableCell>
                                <TableCell>{t('admin.media.trusted')}</TableCell>
                                <TableCell>{t('admin.media.enabled')}</TableCell>
                                <TableCell>{t('admin.media.checked')}</TableCell>
                                <TableCell />
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {channelItems.map((channel) => (
                                <TableRow key={channel._id}>
                                    <TableCell>
                                        <Box display="flex" alignItems="center" gap={1}>
                                            <Avatar src={channel.avatar} alt="" sx={{ width: 28, height: 28 }} />
                                            <a href={channel.url} target="_blank" rel="noopener noreferrer">
                                                {channel.title}
                                            </a>
                                        </Box>
                                    </TableCell>
                                    <TableCell>{channel.platform === 'youtube' ? 'YouTube' : 'Twitch'}</TableCell>
                                    <TableCell>
                                        <TopicSelect
                                            value={channel.topic}
                                            topicLabel={topicLabel}
                                            onChange={(topic) =>
                                                run(updateMediaChannelRequest, { id: channel._id, topic })
                                            }
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <Checkbox
                                            checked={channel.trusted}
                                            inputProps={{ 'aria-label': t('admin.media.trusted') }}
                                            onChange={(event) =>
                                                run(updateMediaChannelRequest, {
                                                    id: channel._id,
                                                    trusted: event.target.checked,
                                                })
                                            }
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <Checkbox
                                            checked={channel.enabled}
                                            inputProps={{ 'aria-label': t('admin.media.enabled') }}
                                            onChange={(event) =>
                                                run(updateMediaChannelRequest, {
                                                    id: channel._id,
                                                    enabled: event.target.checked,
                                                })
                                            }
                                        />
                                    </TableCell>
                                    <TableCell>
                                        {channel.lastCheckedAt
                                            ? moment(channel.lastCheckedAt).format('DD.MM HH:mm')
                                            : t('admin.media.never')}
                                        {channel.lastError ? (
                                            <Typography variant="caption" color="error" display="block">
                                                {channel.lastError}
                                            </Typography>
                                        ) : null}
                                    </TableCell>
                                    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                                        <Button
                                            size="small"
                                            disabled={busy}
                                            onClick={() =>
                                                run(syncMediaChannelRequest, { id: channel._id }, () =>
                                                    t('admin.media.checked'),
                                                )
                                            }
                                        >
                                            {t('admin.media.check')}
                                        </Button>{' '}
                                        <Button
                                            size="small"
                                            color="error"
                                            disabled={busy}
                                            onClick={() => {
                                                if (
                                                    window.confirm(
                                                        t('admin.media.delete_channel_confirm', { title: channel.title }),
                                                    )
                                                ) {
                                                    run(deleteMediaChannelRequest, { id: channel._id });
                                                }
                                            }}
                                        >
                                            {t('admin.media.delete')}
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                ) : (
                    <Typography variant="body2" color="text.secondary">
                        {t('admin.media.no_channels')}
                    </Typography>
                )}
            </Box>

            {/* ---------- Відэа ---------- */}
            <Box component="section" display="grid" gap={1.5}>
                <Typography variant="h6" component="h2">
                    {t('admin.media.videos_title')}
                </Typography>

                <Box display="flex" flexWrap="wrap" gap={1.5} alignItems="center">
                    <ToggleButtonGroup
                        size="small"
                        exclusive
                        value={filter}
                        onChange={(_, value) => value && setFilter(value)}
                    >
                        <ToggleButton value="pending">
                            {t('admin.media.filter_pending', { count: videos?.pending ?? 0 })}
                        </ToggleButton>
                        <ToggleButton value="approved">{t('admin.media.filter_approved')}</ToggleButton>
                        <ToggleButton value="hidden">{t('admin.media.filter_hidden')}</ToggleButton>
                        <ToggleButton value="all">{t('admin.media.filter_all')}</ToggleButton>
                    </ToggleButtonGroup>
                    <Box
                        component="form"
                        display="flex"
                        gap={1}
                        flex={1}
                        minWidth={280}
                        onSubmit={(event: React.FormEvent) => {
                            event.preventDefault();
                            if (videoUrl.trim()) {
                                run(addMediaVideoRequest, { url: videoUrl.trim(), topic: 'games' }, (data) => {
                                    setVideoUrl('');
                                    return data?.video?.title || t('admin.media.add_video');
                                });
                            }
                        }}
                    >
                        <TextField
                            size="small"
                            label={t('admin.media.video_url')}
                            value={videoUrl}
                            onChange={(event) => setVideoUrl(event.target.value)}
                            sx={{ flex: 1 }}
                        />
                        <Button type="submit" variant="outlined" disabled={busy || !videoUrl.trim()}>
                            {t('admin.media.add_video')}
                        </Button>
                    </Box>
                </Box>

                {videoItems.length ? (
                    <Table size="small">
                        <TableBody>
                            {videoItems.map((video) => (
                                <TableRow key={video._id}>
                                    <TableCell sx={{ width: 132 }}>
                                        <a href={video.url} target="_blank" rel="noopener noreferrer">
                                            {video.thumbnail ? (
                                                // eslint-disable-next-line @next/next/no-img-element
                                                <img
                                                    src={video.thumbnail}
                                                    alt=""
                                                    width={120}
                                                    height={68}
                                                    style={{ objectFit: 'cover', display: 'block' }}
                                                    loading="lazy"
                                                />
                                            ) : (
                                                '↗'
                                            )}
                                        </a>
                                    </TableCell>
                                    <TableCell>
                                        <a href={video.url} target="_blank" rel="noopener noreferrer">
                                            {video.title}
                                        </a>
                                        <Typography variant="caption" color="text.secondary" display="block">
                                            {video.channelTitle} · {moment(video.publishedAt).format('DD.MM.YYYY')}
                                            {video.reason ? ` · ${video.reason}` : ''}
                                        </Typography>
                                        <Box display="flex" gap={0.5} mt={0.5}>
                                            <Chip size="small" label={video.status} />
                                            {video.pinned ? <Chip size="small" label={t('admin.media.pinned')} /> : null}
                                        </Box>
                                    </TableCell>
                                    <TableCell sx={{ width: 140 }}>
                                        <TopicSelect
                                            value={video.topic}
                                            topicLabel={topicLabel}
                                            onChange={(topic) => run(updateMediaVideoRequest, { id: video._id, topic })}
                                        />
                                    </TableCell>
                                    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                                        {video.status !== 'approved' ? (
                                            <Button
                                                size="small"
                                                variant="contained"
                                                disabled={busy}
                                                onClick={() =>
                                                    run(updateMediaVideoRequest, { id: video._id, status: 'approved' })
                                                }
                                            >
                                                {t('admin.media.approve')}
                                            </Button>
                                        ) : null}{' '}
                                        {video.status !== 'hidden' ? (
                                            <Button
                                                size="small"
                                                disabled={busy}
                                                onClick={() =>
                                                    run(updateMediaVideoRequest, { id: video._id, status: 'hidden' })
                                                }
                                            >
                                                {t('admin.media.hide')}
                                            </Button>
                                        ) : null}{' '}
                                        <Button
                                            size="small"
                                            disabled={busy}
                                            onClick={() =>
                                                run(updateMediaVideoRequest, { id: video._id, pinned: !video.pinned })
                                            }
                                        >
                                            {video.pinned ? t('admin.media.unpin') : t('admin.media.pin')}
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                ) : (
                    <Typography variant="body2" color="text.secondary">
                        {t('admin.media.no_videos')}
                    </Typography>
                )}
            </Box>
        </Box>
    );
};

const TopicSelect = ({
    value,
    onChange,
    topicLabel,
    label,
}: {
    value: MediaTopic;
    onChange: (topic: MediaTopic) => void;
    topicLabel: (topic: MediaTopic) => string;
    label?: string;
}) => (
    <FormControl size="small" sx={{ minWidth: 120 }}>
        {label ? <InputLabel>{label}</InputLabel> : null}
        <Select
            label={label}
            value={value}
            onChange={(event) => onChange(event.target.value as MediaTopic)}
            inputProps={label ? undefined : { 'aria-label': 'topic' }}
        >
            {TOPICS.map((topic) => (
                <MenuItem key={topic} value={topic}>
                    {topicLabel(topic)}
                </MenuItem>
            ))}
        </Select>
    </FormControl>
);
