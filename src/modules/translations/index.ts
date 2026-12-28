/**
 * Прапанова рэліза: запыт з токенам (праз redux-saga, яна дадае Authorization).
 * Публічныя запыты для server components — у ./api.ts, запыты адмінкі — у modules/admin.
 */
import * as api_helpers from 'react_redux_api';

const modules = 'translations';
const {
    helpers: { actionCreator },
    modules: { ApiRoutes },
} = api_helpers;

const apiRoutes = new ApiRoutes();

export const SUGGEST_TRANSLATION_REQUEST = `${modules}/SUGGEST_TRANSLATION_REQUEST`;
export const suggestTranslationRequest = actionCreator(
    SUGGEST_TRANSLATION_REQUEST,
);

apiRoutes.add(SUGGEST_TRANSLATION_REQUEST, (data: any = {}) => ({
    url: `/translations/suggest`,
    method: 'post',
    data,
}));

export * from './types';
