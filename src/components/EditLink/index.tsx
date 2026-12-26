'use client';
import React from 'react';
import Link from 'next/link';
import { useSelector } from 'react-redux';
import { USER_ROLES } from '@/constants/users';
import { retro as r } from '@/components/Retro';
import { useTranslation } from '@/modules/i18next';

import { getCurrentUserSelector, currentUserIsAuth } from '@/modules/auth';
import { checkPermission } from '@/utils/permissions';

/** Кнопка «Рэдагаваць» для аўтара і адмінаў */
const EditLink = ({ meta, id }: { meta: { user_id: string }; id: string }) => {
    const currentUser: any = useSelector(getCurrentUserSelector);
    const userIsAuth = useSelector(currentUserIsAuth);
    const { t } = useTranslation();

    const canEdit =
        userIsAuth &&
        (checkPermission(currentUser, [USER_ROLES.ADMIN, USER_ROLES.SUPERADMIN]) ||
            currentUser?.user_id === meta?.user_id);

    return canEdit ? (
        <Link className={`${r.btn} ${r.btnSmall}`} href={`/editor/${id}`}>
            ✎ {t('retro.edit')}
        </Link>
    ) : null;
};

export default EditLink;
