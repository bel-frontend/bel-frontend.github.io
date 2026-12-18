'use client';
import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/navigation';

import { getCurrentUserSelector } from '@/modules/auth';
import { checkPermission } from '@/utils/permissions';
import { USER_ROLES } from '@/constants/users';
import { hideNewsRequest } from '@/modules/news';
import styles from '../style.module.scss';

export const AdminHideButton = ({ id }: { id: string }) => {
    const dispatch = useDispatch();
    const router = useRouter();
    const currentUser: any = useSelector(getCurrentUserSelector);
    const [state, setState] = React.useState<'idle' | 'loading' | 'done' | 'error'>('idle');

    if (!currentUser || !checkPermission(currentUser, [USER_ROLES.ADMIN, USER_ROLES.SUPERADMIN])) {
        return null;
    }

    const onClick = () => {
        if (!window.confirm('Схаваць гэтую навіну са стужкі?')) {
            return;
        }
        setState('loading');
        dispatch(
            hideNewsRequest(
                { id },
                {
                    onSuccess: () => {
                        setState('done');
                        router.push('/news');
                        return true;
                    },
                    onFailure: () => {
                        setState('error');
                        return true;
                    },
                },
            ),
        );
    };

    return (
        <button type="button" className={styles.adminButton} onClick={onClick} disabled={state === 'loading' || state === 'done'}>
            {state === 'error' ? 'Памылка, паспрабаваць зноў' : state === 'done' ? 'Схавана' : 'Схаваць навіну (адмін)'}
        </button>
    );
};
