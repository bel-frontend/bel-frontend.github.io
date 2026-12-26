import * as React from 'react';
import CardDft from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import { designBevel } from '@/styles/tokens';

export const Card = ({ children, sx, ...props }: any) => {
    return (
        <CardDft
            sx={{
                width: '100%',
                height: '100%',
                backgroundColor: 'var(--r-face)',
                color: 'var(--r-ink)',
                borderRadius: 'var(--radius-sm)',
                boxShadow: designBevel.window,
                ...sx,
            }}
            {...props}
        >
            <CardContent sx={{ maxHeight: '100%', overflow: 'auto' }}>
                {children}
            </CardContent>
        </CardDft>
    );
};
