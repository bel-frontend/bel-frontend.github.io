import * as api_helpers from 'react_redux_api';

const modules = 'admin';
const {
    helpers: { actionCreator, apiSelector },
    modules: { ApiRoutes },
} = api_helpers;

const apiRoutes = new ApiRoutes();

export interface AdminUser {
    user_id: string;
    email: string;
    user_role: string;
    created?: string;
    last_login?: string;
    banned?: boolean;
    ban_reason?: string;
    banned_at?: string;
}

export interface ModerationArticle {
    artickle_id: string;
    title: string;
    author?: string;
    user_id: string;
    isActive?: boolean;
    updated_at?: string;
    created_at?: string;
    moderation?: {
        status: 'rejected' | 'pending' | 'approved';
        categories?: string[];
        reason?: string;
        by?: 'ai' | 'admin';
    };
}

/** Што зрабіць з кантэнтам пры бане (bf_backend US-4) */
export type BanContentMode = 'hide' | 'delete' | 'keep';

export interface AdminUserContent {
    user: AdminUser;
    /** Колькасць па відах; спіс відаў вызначае бэкэнд */
    counts: Record<string, number>;
    /** Чаму баніць нельга, або null */
    forbidden: string | null;
    canDelete: boolean;
}

export const GET_USER_CONTENT_REQUEST = `${modules}/GET_USER_CONTENT_REQUEST`;
export const GET_ADMIN_USERS_REQUEST = `${modules}/GET_ADMIN_USERS_REQUEST`;
export const BAN_USER_REQUEST = `${modules}/BAN_USER_REQUEST`;
export const UNBAN_USER_REQUEST = `${modules}/UNBAN_USER_REQUEST`;
export const GET_MODERATION_ARTICLES_REQUEST = `${modules}/GET_MODERATION_ARTICLES_REQUEST`;
export const SET_MODERATION_DECISION_REQUEST = `${modules}/SET_MODERATION_DECISION_REQUEST`;

export const getAdminUsersRequest = actionCreator(GET_ADMIN_USERS_REQUEST);
export const getUserContentRequest = actionCreator(GET_USER_CONTENT_REQUEST);
export const banUserRequest = actionCreator(BAN_USER_REQUEST);
export const unbanUserRequest = actionCreator(UNBAN_USER_REQUEST);
export const getModerationArticlesRequest = actionCreator(
    GET_MODERATION_ARTICLES_REQUEST,
);
export const setModerationDecisionRequest = actionCreator(
    SET_MODERATION_DECISION_REQUEST,
);

apiRoutes.add(GET_ADMIN_USERS_REQUEST, ({ ...params }: any = {}) => ({
    url: `/admin/users`,
    method: 'get',
    params,
}));

apiRoutes.add(GET_USER_CONTENT_REQUEST, ({ user_id }: any = {}) => ({
    url: `/admin/users/${user_id}/content`,
    method: 'get',
}));

apiRoutes.add(BAN_USER_REQUEST, ({ user_id, reason, content }: any = {}) => ({
    url: `/admin/users/${user_id}/ban`,
    method: 'put',
    data: { reason, content },
}));

apiRoutes.add(UNBAN_USER_REQUEST, ({ user_id }: any = {}) => ({
    url: `/admin/users/${user_id}/ban`,
    method: 'delete',
}));

apiRoutes.add(GET_MODERATION_ARTICLES_REQUEST, () => ({
    url: `/admin/moderation/articles`,
    method: 'get',
}));

apiRoutes.add(
    SET_MODERATION_DECISION_REQUEST,
    ({ id, decision, reason }: any = {}) => ({
        url: `/admin/articles/${id}/moderation`,
        method: 'put',
        data: { decision, reason },
    }),
);

export const getAdminUsersSelector = apiSelector(GET_ADMIN_USERS_REQUEST);
export const getModerationArticlesSelector = apiSelector(
    GET_MODERATION_ARTICLES_REQUEST,
);

// ============================================
// 📰 Навіны (адмінка)
// ============================================

export interface AdminNewsItem {
    _id: string;
    title: string;
    category: string;
    source: string;
    link: string;
    publishedAt: string;
    hidden: boolean;
    /** Куды навіна ўжо адпраўлена */
    telegram?: TelegramPost[];
}

export interface TelegramPost {
    chatId: string;
    title: string;
    link?: string;
    sentAt: string;
}

export interface AdminNewsStats {
    sentArticles: number;
    fetchedArticles: number;
    news: number;
    hiddenNews: number;
}

export const GET_ADMIN_NEWS_STATS_REQUEST = `${modules}/GET_ADMIN_NEWS_STATS_REQUEST`;
export const GET_ADMIN_NEWS_REQUEST = `${modules}/GET_ADMIN_NEWS_REQUEST`;
export const CLEAR_SENT_ARTICLES_REQUEST = `${modules}/CLEAR_SENT_ARTICLES_REQUEST`;
export const DELETE_ALL_NEWS_REQUEST = `${modules}/DELETE_ALL_NEWS_REQUEST`;
export const DELETE_NEWS_REQUEST = `${modules}/DELETE_NEWS_REQUEST`;

export const getAdminNewsStatsRequest = actionCreator(GET_ADMIN_NEWS_STATS_REQUEST);
export const getAdminNewsRequest = actionCreator(GET_ADMIN_NEWS_REQUEST);
export const clearSentArticlesRequest = actionCreator(CLEAR_SENT_ARTICLES_REQUEST);
export const deleteAllNewsRequest = actionCreator(DELETE_ALL_NEWS_REQUEST);
export const deleteNewsRequest = actionCreator(DELETE_NEWS_REQUEST);

apiRoutes.add(GET_ADMIN_NEWS_STATS_REQUEST, () => ({
    url: `/admin/news/stats`,
    method: 'get',
}));

apiRoutes.add(GET_ADMIN_NEWS_REQUEST, ({ ...params }: any = {}) => ({
    url: `/admin/news`,
    method: 'get',
    params,
}));

apiRoutes.add(CLEAR_SENT_ARTICLES_REQUEST, ({ includeFetched = false }: any = {}) => ({
    url: `/admin/news/sent-articles`,
    method: 'delete',
    params: { includeFetched: String(Boolean(includeFetched)) },
}));

apiRoutes.add(DELETE_ALL_NEWS_REQUEST, () => ({
    url: `/admin/news`,
    method: 'delete',
}));

apiRoutes.add(DELETE_NEWS_REQUEST, ({ id }: any = {}) => ({
    url: `/admin/news/${id}`,
    method: 'delete',
}));

export const getAdminNewsStatsSelector = apiSelector(GET_ADMIN_NEWS_STATS_REQUEST);
export const getAdminNewsSelector = apiSelector(GET_ADMIN_NEWS_REQUEST);

// ---------- Навіны ў Telegram (bf_backend: news_bot/telegram) ----------
export interface TelegramChannel {
    chatId: string;
    title: string;
    username?: string;
    selected: boolean;
}

export interface TelegramSettings {
    channels: TelegramChannel[];
    withImage: boolean;
    silent: boolean;
    signature: string;
}

export interface TelegramStatus {
    /** Імя бота; няма — бот не падключаны. Токен API не аддае */
    bot?: string;
    settings: TelegramSettings;
    /** Пасля замены бота: каналы, у якія ён не можа пісаць */
    warnings?: string[];
}

export interface TelegramPreview {
    markdown: string;
    imageUrl?: string;
    /** Гатовы HTML Telegram, па адным радку на паведамленне */
    messages: string[];
}

export interface TelegramSendResult {
    chatId: string;
    title: string;
    ok: boolean;
    link?: string;
    imageSkipped?: boolean;
    /** Навіна ўжо была ў канале, другі раз не адпраўлялі */
    skipped?: boolean;
    error?: string;
}

export interface TelegramQueueItem {
    _id: string;
    /** Няма — свой пост, а не навіна са спіса */
    newsId?: string;
    title: string;
    imageUrl?: string;
    chatIds: string[];
    markdown: string;
    withImage: boolean;
    silent: boolean;
    /** Адмін пагадзіўся на другі пост у тым жа канале */
    repeat?: boolean;
    scheduledAt: string;
    status: 'scheduled' | 'sending' | 'failed';
    results?: TelegramSendResult[];
    error?: string;
}

export interface TelegramQueue {
    items: TelegramQueueItem[];
    /** Калі выйдзе пост, пастаўлены «У чаргу» зараз */
    nextSlot: string;
}

export const GET_NEWS_TELEGRAM_REQUEST = `${modules}/GET_NEWS_TELEGRAM_REQUEST`;
export const SAVE_NEWS_TELEGRAM_REQUEST = `${modules}/SAVE_NEWS_TELEGRAM_REQUEST`;
export const CONNECT_TELEGRAM_BOT_REQUEST = `${modules}/CONNECT_TELEGRAM_BOT_REQUEST`;
export const DISCONNECT_TELEGRAM_BOT_REQUEST = `${modules}/DISCONNECT_TELEGRAM_BOT_REQUEST`;
export const PREVIEW_NEWS_TELEGRAM_REQUEST = `${modules}/PREVIEW_NEWS_TELEGRAM_REQUEST`;
export const SEND_NEWS_TELEGRAM_REQUEST = `${modules}/SEND_NEWS_TELEGRAM_REQUEST`;

export const getNewsTelegramRequest = actionCreator(GET_NEWS_TELEGRAM_REQUEST);
export const saveNewsTelegramRequest = actionCreator(SAVE_NEWS_TELEGRAM_REQUEST);
export const connectTelegramBotRequest = actionCreator(CONNECT_TELEGRAM_BOT_REQUEST);
export const disconnectTelegramBotRequest = actionCreator(DISCONNECT_TELEGRAM_BOT_REQUEST);
export const previewNewsTelegramRequest = actionCreator(PREVIEW_NEWS_TELEGRAM_REQUEST);
export const sendNewsTelegramRequest = actionCreator(SEND_NEWS_TELEGRAM_REQUEST);

apiRoutes.add(GET_NEWS_TELEGRAM_REQUEST, () => ({ url: `/admin/news/telegram`, method: 'get' }));
apiRoutes.add(SAVE_NEWS_TELEGRAM_REQUEST, (data: any = {}) => ({ url: `/admin/news/telegram`, method: 'put', data }));
apiRoutes.add(CONNECT_TELEGRAM_BOT_REQUEST, (data: any = {}) => ({
    url: `/admin/news/telegram/bot`,
    method: 'put',
    data,
}));
apiRoutes.add(DISCONNECT_TELEGRAM_BOT_REQUEST, () => ({ url: `/admin/news/telegram/bot`, method: 'delete' }));
/** Без id — свой пост */
const telegramPostUrl = (id?: string) => (id ? `/admin/news/${id}/telegram` : `/admin/news/telegram/posts`);

apiRoutes.add(PREVIEW_NEWS_TELEGRAM_REQUEST, ({ id, ...data }: any = {}) => ({
    url: `${telegramPostUrl(id)}/preview`,
    method: 'post',
    data,
}));
apiRoutes.add(SEND_NEWS_TELEGRAM_REQUEST, ({ id, ...data }: any = {}) => ({
    url: telegramPostUrl(id),
    method: 'post',
    data,
}));

const TELEGRAM_QUEUE_URL = `/admin/news/telegram/queue`;
export const GET_TELEGRAM_QUEUE_REQUEST = `${modules}/GET_TELEGRAM_QUEUE_REQUEST`;
export const SCHEDULE_TELEGRAM_REQUEST = `${modules}/SCHEDULE_TELEGRAM_REQUEST`;
export const UPDATE_TELEGRAM_QUEUE_REQUEST = `${modules}/UPDATE_TELEGRAM_QUEUE_REQUEST`;
export const DELETE_TELEGRAM_QUEUE_REQUEST = `${modules}/DELETE_TELEGRAM_QUEUE_REQUEST`;
export const PREVIEW_TELEGRAM_QUEUE_REQUEST = `${modules}/PREVIEW_TELEGRAM_QUEUE_REQUEST`;
export const SEND_TELEGRAM_QUEUE_REQUEST = `${modules}/SEND_TELEGRAM_QUEUE_REQUEST`;

export const getTelegramQueueRequest = actionCreator(GET_TELEGRAM_QUEUE_REQUEST);
export const scheduleTelegramRequest = actionCreator(SCHEDULE_TELEGRAM_REQUEST);
export const updateTelegramQueueRequest = actionCreator(UPDATE_TELEGRAM_QUEUE_REQUEST);
export const deleteTelegramQueueRequest = actionCreator(DELETE_TELEGRAM_QUEUE_REQUEST);
export const previewTelegramQueueRequest = actionCreator(PREVIEW_TELEGRAM_QUEUE_REQUEST);
export const sendTelegramQueueRequest = actionCreator(SEND_TELEGRAM_QUEUE_REQUEST);

apiRoutes.add(GET_TELEGRAM_QUEUE_REQUEST, () => ({ url: TELEGRAM_QUEUE_URL, method: 'get' }));
apiRoutes.add(SCHEDULE_TELEGRAM_REQUEST, ({ id, ...data }: any = {}) => ({
    url: `${telegramPostUrl(id)}/schedule`,
    method: 'post',
    data,
}));
apiRoutes.add(UPDATE_TELEGRAM_QUEUE_REQUEST, ({ id, ...data }: any = {}) => ({
    url: `${TELEGRAM_QUEUE_URL}/${id}`,
    method: 'put',
    data,
}));
apiRoutes.add(DELETE_TELEGRAM_QUEUE_REQUEST, ({ id }: any = {}) => ({
    url: `${TELEGRAM_QUEUE_URL}/${id}`,
    method: 'delete',
}));
apiRoutes.add(PREVIEW_TELEGRAM_QUEUE_REQUEST, ({ id, ...data }: any = {}) => ({
    url: `${TELEGRAM_QUEUE_URL}/${id}/preview`,
    method: 'post',
    data,
}));
apiRoutes.add(SEND_TELEGRAM_QUEUE_REQUEST, ({ id }: any = {}) => ({
    url: `${TELEGRAM_QUEUE_URL}/${id}/send`,
    method: 'post',
}));

// ---------- Відэа і стрымы (bf_backend: src/routes/media.ts) ----------
export const GET_MEDIA_STATUS_REQUEST = `${modules}/GET_MEDIA_STATUS_REQUEST`;
export const GET_MEDIA_CHANNELS_REQUEST = `${modules}/GET_MEDIA_CHANNELS_REQUEST`;
export const ADD_MEDIA_CHANNEL_REQUEST = `${modules}/ADD_MEDIA_CHANNEL_REQUEST`;
export const UPDATE_MEDIA_CHANNEL_REQUEST = `${modules}/UPDATE_MEDIA_CHANNEL_REQUEST`;
export const DELETE_MEDIA_CHANNEL_REQUEST = `${modules}/DELETE_MEDIA_CHANNEL_REQUEST`;
export const SYNC_MEDIA_CHANNEL_REQUEST = `${modules}/SYNC_MEDIA_CHANNEL_REQUEST`;
export const GET_MEDIA_VIDEOS_REQUEST = `${modules}/GET_MEDIA_VIDEOS_REQUEST`;
export const ADD_MEDIA_VIDEO_REQUEST = `${modules}/ADD_MEDIA_VIDEO_REQUEST`;
export const UPDATE_MEDIA_VIDEO_REQUEST = `${modules}/UPDATE_MEDIA_VIDEO_REQUEST`;
export const SYNC_MEDIA_REQUEST = `${modules}/SYNC_MEDIA_REQUEST`;

export const getMediaStatusRequest = actionCreator(GET_MEDIA_STATUS_REQUEST);
export const getMediaChannelsRequest = actionCreator(GET_MEDIA_CHANNELS_REQUEST);
export const addMediaChannelRequest = actionCreator(ADD_MEDIA_CHANNEL_REQUEST);
export const updateMediaChannelRequest = actionCreator(UPDATE_MEDIA_CHANNEL_REQUEST);
export const deleteMediaChannelRequest = actionCreator(DELETE_MEDIA_CHANNEL_REQUEST);
export const syncMediaChannelRequest = actionCreator(SYNC_MEDIA_CHANNEL_REQUEST);
export const getMediaVideosRequest = actionCreator(GET_MEDIA_VIDEOS_REQUEST);
export const addMediaVideoRequest = actionCreator(ADD_MEDIA_VIDEO_REQUEST);
export const updateMediaVideoRequest = actionCreator(UPDATE_MEDIA_VIDEO_REQUEST);
export const syncMediaRequest = actionCreator(SYNC_MEDIA_REQUEST);

apiRoutes.add(GET_MEDIA_STATUS_REQUEST, () => ({ url: `/admin/media/status`, method: 'get' }));
apiRoutes.add(GET_MEDIA_CHANNELS_REQUEST, () => ({ url: `/admin/media/channels`, method: 'get' }));
apiRoutes.add(ADD_MEDIA_CHANNEL_REQUEST, (data: any = {}) => ({ url: `/admin/media/channels`, method: 'post', data }));
apiRoutes.add(UPDATE_MEDIA_CHANNEL_REQUEST, ({ id, ...data }: any = {}) => ({
    url: `/admin/media/channels/${id}`,
    method: 'patch',
    data,
}));
apiRoutes.add(DELETE_MEDIA_CHANNEL_REQUEST, ({ id }: any = {}) => ({ url: `/admin/media/channels/${id}`, method: 'delete' }));
apiRoutes.add(SYNC_MEDIA_CHANNEL_REQUEST, ({ id }: any = {}) => ({ url: `/admin/media/channels/${id}/sync`, method: 'post' }));
apiRoutes.add(GET_MEDIA_VIDEOS_REQUEST, (params: any = {}) => ({ url: `/admin/media/videos`, method: 'get', params }));
apiRoutes.add(ADD_MEDIA_VIDEO_REQUEST, (data: any = {}) => ({ url: `/admin/media/videos`, method: 'post', data }));
apiRoutes.add(UPDATE_MEDIA_VIDEO_REQUEST, ({ id, ...data }: any = {}) => ({
    url: `/admin/media/videos/${id}`,
    method: 'patch',
    data,
}));
apiRoutes.add(SYNC_MEDIA_REQUEST, (data: any = { what: 'all' }) => ({ url: `/admin/media/sync`, method: 'post', data }));

export const getMediaStatusSelector = apiSelector(GET_MEDIA_STATUS_REQUEST);
export const getMediaChannelsSelector = apiSelector(GET_MEDIA_CHANNELS_REQUEST);
export const getMediaVideosSelector = apiSelector(GET_MEDIA_VIDEOS_REQUEST);

// ---------- Гульні (каталог) ----------
export const GET_GAMES_ADMIN_REQUEST = `${modules}/GET_GAMES_ADMIN_REQUEST`;
export const CHECK_GAME_URL_REQUEST = `${modules}/CHECK_GAME_URL_REQUEST`;
export const ADD_GAME_REQUEST = `${modules}/ADD_GAME_REQUEST`;
export const UPDATE_GAME_REQUEST = `${modules}/UPDATE_GAME_REQUEST`;
export const DELETE_GAME_REQUEST = `${modules}/DELETE_GAME_REQUEST`;

export const getGamesAdminRequest = actionCreator(GET_GAMES_ADMIN_REQUEST);
export const checkGameUrlRequest = actionCreator(CHECK_GAME_URL_REQUEST);
export const addGameRequest = actionCreator(ADD_GAME_REQUEST);
export const updateGameRequest = actionCreator(UPDATE_GAME_REQUEST);
export const deleteGameRequest = actionCreator(DELETE_GAME_REQUEST);

apiRoutes.add(GET_GAMES_ADMIN_REQUEST, () => ({ url: `/admin/games`, method: 'get' }));
apiRoutes.add(CHECK_GAME_URL_REQUEST, (data: any = {}) => ({ url: `/admin/games/check`, method: 'post', data }));
apiRoutes.add(ADD_GAME_REQUEST, (data: any = {}) => ({ url: `/admin/games`, method: 'post', data }));
apiRoutes.add(UPDATE_GAME_REQUEST, ({ id, ...data }: any = {}) => ({ url: `/admin/games/${id}`, method: 'patch', data }));
apiRoutes.add(DELETE_GAME_REQUEST, ({ id }: any = {}) => ({ url: `/admin/games/${id}`, method: 'delete' }));

export const getGamesAdminSelector = apiSelector(GET_GAMES_ADMIN_REQUEST);

// ---------- Рэестр (bf_backend: src/routes/registry_watch.ts) ----------
export interface RegistryMatch {
    _id: string;
    direction: 'us_in_list' | 'link_on_site';
    confidence: 'exact' | 'possible';
    target: { kind: string; id: string; title: string; url: string };
    matched: string;
    entryText: string;
    decision: string;
    status: 'open' | 'ignored';
    firstSeenAt: string;
    notifiedAt?: string | null;
    resolvedAt?: string | null;
}

export interface RegistryState {
    lastCheckAt?: string;
    lastSuccessAt?: string;
    lastError?: string | null;
    file?: { url: string; modifiedAt?: string };
    entries?: number;
}

export const GET_REGISTRY_REQUEST = `${modules}/GET_REGISTRY_REQUEST`;
export const CHECK_REGISTRY_REQUEST = `${modules}/CHECK_REGISTRY_REQUEST`;
export const UPDATE_REGISTRY_MATCH_REQUEST = `${modules}/UPDATE_REGISTRY_MATCH_REQUEST`;

export const getRegistryRequest = actionCreator(GET_REGISTRY_REQUEST);
export const checkRegistryRequest = actionCreator(CHECK_REGISTRY_REQUEST);
export const updateRegistryMatchRequest = actionCreator(UPDATE_REGISTRY_MATCH_REQUEST);

apiRoutes.add(GET_REGISTRY_REQUEST, () => ({ url: `/admin/registry`, method: 'get' }));
apiRoutes.add(CHECK_REGISTRY_REQUEST, () => ({ url: `/admin/registry/check`, method: 'post' }));
apiRoutes.add(UPDATE_REGISTRY_MATCH_REQUEST, ({ id, status }: any = {}) => ({
    url: `/admin/registry/matches/${id}`,
    method: 'patch',
    data: { status },
}));

export const getRegistrySelector = apiSelector(GET_REGISTRY_REQUEST);

// ---------- Пераклады фільмаў, серыялаў і анімэ ----------
export const GET_TRANSLATIONS_ADMIN_REQUEST = `${modules}/GET_TRANSLATIONS_ADMIN_REQUEST`;
/** Чарга прапаноў — асобны запыт, каб не залежала ад фільтра спіса */
export const GET_TRANSLATIONS_QUEUE_REQUEST = `${modules}/GET_TRANSLATIONS_QUEUE_REQUEST`;
export const CHECK_TRANSLATION_URL_REQUEST = `${modules}/CHECK_TRANSLATION_URL_REQUEST`;
export const ADD_TRANSLATION_REQUEST = `${modules}/ADD_TRANSLATION_REQUEST`;
export const UPDATE_TRANSLATION_REQUEST = `${modules}/UPDATE_TRANSLATION_REQUEST`;
export const DELETE_TRANSLATION_REQUEST = `${modules}/DELETE_TRANSLATION_REQUEST`;

export const getTranslationsAdminRequest = actionCreator(GET_TRANSLATIONS_ADMIN_REQUEST);
export const getTranslationsQueueRequest = actionCreator(GET_TRANSLATIONS_QUEUE_REQUEST);
export const checkTranslationUrlRequest = actionCreator(CHECK_TRANSLATION_URL_REQUEST);
export const addTranslationRequest = actionCreator(ADD_TRANSLATION_REQUEST);
export const updateTranslationRequest = actionCreator(UPDATE_TRANSLATION_REQUEST);
export const deleteTranslationRequest = actionCreator(DELETE_TRANSLATION_REQUEST);

apiRoutes.add(GET_TRANSLATIONS_ADMIN_REQUEST, ({ ...params }: any = {}) => ({ url: `/admin/translations`, method: 'get', params }));
apiRoutes.add(GET_TRANSLATIONS_QUEUE_REQUEST, () => ({
    url: `/admin/translations`,
    method: 'get',
    params: { status: 'pending', limit: 100 },
}));
apiRoutes.add(CHECK_TRANSLATION_URL_REQUEST, (data: any = {}) => ({ url: `/admin/translations/check`, method: 'post', data }));
apiRoutes.add(ADD_TRANSLATION_REQUEST, (data: any = {}) => ({ url: `/admin/translations`, method: 'post', data }));
apiRoutes.add(UPDATE_TRANSLATION_REQUEST, ({ id, ...data }: any = {}) => ({ url: `/admin/translations/${id}`, method: 'patch', data }));
apiRoutes.add(DELETE_TRANSLATION_REQUEST, ({ id }: any = {}) => ({ url: `/admin/translations/${id}`, method: 'delete' }));

export const getTranslationsAdminSelector = apiSelector(GET_TRANSLATIONS_ADMIN_REQUEST);
export const getTranslationsQueueSelector = apiSelector(GET_TRANSLATIONS_QUEUE_REQUEST);
