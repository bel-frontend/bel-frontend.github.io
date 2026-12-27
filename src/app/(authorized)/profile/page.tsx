import React, { Suspense } from 'react';
import Profile from '@/containers/Profile';

// useSearchParams (укладка ў адрасе) патрабуе Suspense
const page = () => (
    <Suspense fallback={null}>
        <Profile />
    </Suspense>
);

export default page;
