'use client';
import * as React from 'react';
import { useFormik } from 'formik';
import { useDispatch } from 'react-redux';
import * as yup from 'yup';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslation } from '@/modules/i18next';
import { AUTH_PATHS, goBackOrHome } from '@/helpers/goBack';

import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { loginRequest } from '@/modules/auth';

const validationSchema = (t?: any) =>
    yup.object({
        email: yup.string().email().required(),
        password: yup.string().min(6).required(),
    });

const Auth = () => {
    const history = useRouter();
    const dispatch = useDispatch();
    const { t } = useTranslation();
    const { handleChange, values, handleSubmit, setErrors, errors } = useFormik(
        {
            initialValues: {
                email: '',
                password: '',
            },
            validationSchema: validationSchema(),
            onSubmit: ({ email, password }) => {
                dispatch(
                    loginRequest(
                        { email, password },
                        {
                            onSuccess: () => {
                                goBackOrHome(history, AUTH_PATHS);
                            },
                            onFailure: ({ response: { data: err } }: any) => {
                                // ban error is an object with message
                                setErrors({ email: err?.message || err });
                            },
                        },
                    ),
                );
            },
        },
    );

    return (
        <Box sx={{ mb: 0, mt: 1 }}>
            <Typography textAlign={'center'} variant="h4">
                {t('auth.login.title')}
            </Typography>
            <Box component="form" onSubmit={handleSubmit} noValidate>
                <TextField
                    margin="dense"
                    required
                    variant="outlined"
                    fullWidth
                    id="email"
                    label={t('auth.login.email')}
                    name="email"
                    autoComplete="email"
                    value={values.email}
                    onChange={handleChange('email')}
                    autoFocus
                    helperText={errors.email}
                    error={Boolean(errors.email)}
                />
                <TextField
                    required
                    variant="outlined"
                    fullWidth
                    name="password"
                    label={t('auth.login.password')}
                    type="password"
                    id="password"
                    autoComplete="current-password"
                    value={values.password}
                    onChange={handleChange('password')}
                    helperText={errors.password}
                    error={Boolean(errors.password)}
                    margin="dense"
                />
                <Box mt={2} mb={2}>
                    <Link href="/register">
                        {t('auth.login.go_to_register')}
                    </Link>
                </Box>
                <Button
                    type="submit"
                    fullWidth
                    variant="contained"
                    color="primary"
                    sx={{ mt: 1, mb: 1 }}
                >
                    {t('auth.login.submit_button')}
                </Button>
            </Box>
        </Box>
    );
};

export default Auth;
