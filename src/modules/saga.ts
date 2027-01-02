import {
    all,
    put,
    select,
    delay,
    call,
    takeEvery,
    fork,
} from 'redux-saga/effects';
//@ts-ignore
import * as apiHelpers from 'react_redux_api';
import { set, get } from 'lodash';
import { initModuleSaga } from './init';
import {
    notificationSaga,
    showError,
    showSuccess,
} from '@/modules/notification';
import {
    authModuleSaga,
    authHashSelector,
    logoutAction,
    checkUserAccess,
} from '@/modules/auth';
import { i18nextModuleSaga } from './i18next';

import { artickleModuleSaga } from '@/modules/artickles';

const {
    modules: { apiWatchRequest },
    axios: { init },
} = apiHelpers;

if (process.env.NODE_ENV == 'development') {
    // init('https://api.bel-geek.com');
    init('http://localhost:3002');
    // init('https://api-test.bel-geek.com');
} else if (process.env.NODE_ENV == 'production') {
    // init('http://localhost:3001');
    init('https://api.bel-geek.com');
    // init(process.env.PROD_URL);
}

// TODO:  need refactoring

// requests whose result is visible immediately: no success toast
const SILENT_URLS =
    /\/like\/[^/?]+(?:\?[^#]*)?$|\/comment\/[^/]+\/vote$|\/artickles\/[^/]+\/view$|\/admin\/news\/(?:[^/]+\/)?telegram(?:\/|$)/;
// background requests: their errors are not shown to user
const isSilentBackgroundRequest = (config: any = {}) =>
    (config.method === 'get' && /\/like\/[^/?]+(?:\?[^#]*)?$/.test(config.url || '')) ||
    // лічыльнік праглядаў (кабінет аўтара)
    (config.method === 'post' && /\/artickles\/[^/]+\/view$/.test(config.url || ''));

function* rootSaga(dispatch: any) {
    yield all([
        apiWatchRequest(
            {
                additiveCallback: function* ({
                    showLoaderFlag = false,
                    ...data
                }): Generator<any> {
                    //show loader
                    if (showLoaderFlag) {
                        // yield put(showLoader());
                    }

                    // add credentials for  request
                    const credentials = yield select(authHashSelector);
                    if (credentials) {
                        set(data, 'headers.Authorization', `${credentials}`);
                    }
                    return data;
                },
                successCallback: function* (data: any) {
                    // yield put(hideLoader());
                    if (
                        (data.config.method === 'put' ||
                            data.config.method === 'post' ||
                            data.config.method === 'delete') &&
                        !SILENT_URLS.test(data.config.url || '')
                    ) {
                        const message = get(data, 'data.message');
                        if (message) {
                            yield put(showSuccess({ message }));
                        } else {
                            yield put(
                                showSuccess({
                                    message: 'Successful operation.',
                                }),
                            );
                        }
                    }
                },
                failedCallback: function* (data: any) {
                    const dataStatus = data.status;
                    // console.log(data);

                    // redirect to login
                    // yield put(hideLoader());
                    const error = get(data, 'response.data');
                    console.log('saga error', error);
                    if (isSilentBackgroundRequest(data?.response?.config))
                        return;
                    // banned user: log out and show the reason
                    if (error?.type === 'banned') {
                        yield put(logoutAction());
                        yield put(showError({ message: error.message }));
                        return;
                    }
                    // moderation rejection / form validation is shown by the form itself
                    if (error?.type === 'moderation' || error?.type === 'form') return;
                    switch (true) {
                        case dataStatus === 400: {
                            yield put(
                                showError({ message: error?.message || error }),
                            );
                            return;
                        }
                        // case typeof error === 'object' && error.type === 'snack': {
                        //     yield put(showError({ message: error.message }));
                        //     return;
                        // }

                        case dataStatus === 401:
                            yield put(checkUserAccess());
                            return;
                        case dataStatus === 404:
                            yield put(
                                showError({
                                    message: 'Не знойдзена',
                                }),
                            );
                            return;
                        case dataStatus === 500:
                            yield put(
                                showError({
                                    message: 'Internal server error.',
                                }),
                            );
                            return;
                        case dataStatus === 406: {
                            const message = get(
                                data,
                                'response.data.message',
                                'Internal server error.',
                            );
                            yield put(showError({ message }));
                            return;
                        }
                        case dataStatus === 403: {
                            const message = get(
                                data,
                                'response.data.message',
                                'Internal server error.',
                            );
                            yield put(showError({ message }));
                            return;
                        }
                        case dataStatus === 413: {
                            const message = get(
                                data,
                                'response.data.message',
                                'Request file is too large.',
                            );
                            yield put(showError({ message }));
                            return;
                        }
                        default: {
                            if (
                                typeof error === 'object' &&
                                error.type === 'popup'
                            ) {
                                yield put(
                                    showError({ message: error.message }),
                                );
                            }
                            return;
                        }
                    }
                },
            },
            takeEvery,
        ),
        initModuleSaga(dispatch),
        notificationSaga(dispatch),
        authModuleSaga(dispatch),
        artickleModuleSaga(dispatch),
        i18nextModuleSaga(dispatch),
    ]);
}

export default rootSaga;
