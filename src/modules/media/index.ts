/**
 * Прапанова відэа: запыт з токенам (праз redux-saga, яна дадае Authorization).
 * Публічныя запыты для server components — у ./api.ts, запыты адмінкі — у modules/admin.
 */
import * as api_helpers from 'react_redux_api';

const modules = 'media';
const {
    helpers: { actionCreator },
    modules: { ApiRoutes },
} = api_helpers;

const apiRoutes = new ApiRoutes();

export const SUGGEST_VIDEO_REQUEST = `${modules}/SUGGEST_VIDEO_REQUEST`;
export const suggestVideoRequest = actionCreator(SUGGEST_VIDEO_REQUEST);

apiRoutes.add(SUGGEST_VIDEO_REQUEST, (data: any = {}) => ({
    url: `/media/videos/suggest`,
    method: 'post',
    data,
}));
