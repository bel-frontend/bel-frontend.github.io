'use client';
import React from 'react';
import { useParams } from 'next/navigation';
import { useSelector } from 'react-redux';

import { Bsod } from '@/components/Bsod';
import { currentUserIsAuth } from '@/modules/auth';

import Draft from './Draft';

/**
 * 404 артыкула. Сервер не ведае токена, таму заблакаваны артыкул для яго не існуе.
 * Уваходжаным паўтараем запыт з токенам: аўтар і адмін убачаць артыкул па звычайнай спасылцы (ART-14).
 */
const ArticleNotFound = () => {
    const { id } = useParams<{ id: string }>();
    const userIsAuth = useSelector(currentUserIsAuth);
    // уваход вядомы толькі ў браўзеры; першы рэндэр мусіць супадаць з серверным
    const [mounted, setMounted] = React.useState(false);
    React.useEffect(() => setMounted(true), []);

    return mounted && userIsAuth ? <Draft match={{ params: { id } }} /> : <Bsod />;
};

export default ArticleNotFound;
