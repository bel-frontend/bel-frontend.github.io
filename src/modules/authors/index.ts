/**
 * Кабінет аўтара: запыты з токенам (праз redux-saga, яна дадае Authorization).
 * Публічныя запыты для server components — у ./api.ts.
 */
import * as api_helpers from 'react_redux_api';

const modules = 'authors';
const {
    helpers: { actionCreator, apiSelector },
    modules: { ApiRoutes },
} = api_helpers;

const apiRoutes = new ApiRoutes();

export const GET_MY_AUTHOR_PROFILE_REQUEST = `${modules}/GET_MY_AUTHOR_PROFILE_REQUEST`;
export const SAVE_MY_AUTHOR_PROFILE_REQUEST = `${modules}/SAVE_MY_AUTHOR_PROFILE_REQUEST`;
export const GET_MY_AUTHOR_STATS_REQUEST = `${modules}/GET_MY_AUTHOR_STATS_REQUEST`;
export const ADD_ARTICLE_VIEW_REQUEST = `${modules}/ADD_ARTICLE_VIEW_REQUEST`;

export const getMyAuthorProfileRequest = actionCreator(GET_MY_AUTHOR_PROFILE_REQUEST);
export const saveMyAuthorProfileRequest = actionCreator(SAVE_MY_AUTHOR_PROFILE_REQUEST);
export const getMyAuthorStatsRequest = actionCreator(GET_MY_AUTHOR_STATS_REQUEST);
export const addArticleViewRequest = actionCreator(ADD_ARTICLE_VIEW_REQUEST);

apiRoutes.add(GET_MY_AUTHOR_PROFILE_REQUEST, () => ({ url: `/me/author-profile`, method: 'get' }));
apiRoutes.add(SAVE_MY_AUTHOR_PROFILE_REQUEST, (data: any = {}) => ({
    url: `/me/author-profile`,
    method: 'put',
    data,
}));
apiRoutes.add(GET_MY_AUTHOR_STATS_REQUEST, () => ({ url: `/me/author-stats`, method: 'get' }));
// без цела: бэкэнд (Fastify) адхіляе пусты JSON-body
apiRoutes.add(ADD_ARTICLE_VIEW_REQUEST, ({ id }: { id: string }) => ({
    url: `/artickles/${id}/view`,
    method: 'post',
}));

export const getMyAuthorProfileSelector = apiSelector(GET_MY_AUTHOR_PROFILE_REQUEST);
export const getMyAuthorStatsSelector = apiSelector(GET_MY_AUTHOR_STATS_REQUEST);

/** Раз за сесію браўзера на артыкул: дэдуп праглядаў (бэкэнд AR-9) */
export const shouldCountView = (id: string) => {
    try {
        const key = `article-viewed:${id}`;
        if (sessionStorage.getItem(key)) return false;
        sessionStorage.setItem(key, '1');
        return true;
    } catch {
        return false;
    }
};

export * from './types';
export { authorHref } from './api';
