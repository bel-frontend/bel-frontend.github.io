'use client';
import React, { useState } from 'react';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useTranslation } from '@/modules/i18next';
import { AUTH_PATHS, goBackOrHome } from '@/helpers/goBack';
import { useDispatch } from 'react-redux';
import { useRouter } from 'next/navigation';

import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import Dialog from '@mui/material/Dialog';

import { registerRequest } from '@/modules/auth';

import styles from './style.module.scss';
import { PrivacyPolicy } from './PrivacyPolicy';

const validationSchema = (t: any) =>
    yup.object({
        email: yup.string().email().required(),
        password: yup
            .string()
            .min(6, t('auth.signup.validation.password_min'))
            .required(),
        confirm_password: yup
            .string()
            .min(6)
            .required()
            .oneOf(
                [yup.ref('password'), ''],
                t('auth.signup.validation.passwords_match'),
            ),
    });

const SignUp = () => {
    const [isOpenDialog, setIsOpenDialog] = useState(false);
    const dispatch = useDispatch();
    const { t } = useTranslation();
    const history = useRouter();
    const {
        handleChange,
        handleBlur,
        touched,
        values,
        handleSubmit,
        errors,
        setErrors,
    } = useFormik({
        initialValues: {
            email: '',
            password: '',
            confirm_password: '',
            privacy_policy: false,
        },
        validationSchema: validationSchema(t),
        onSubmit: ({ email, password, ...values }) => {
            dispatch(
                registerRequest(
                    { email, password },
                    {
                        onSuccess: () => {
                            goBackOrHome(history, AUTH_PATHS);
                        },
                        onFailure: ({ response: { data: err } }: any) => {
                            console.error(err);
                            setErrors({ email: err });
                        },
                    },
                ),
            );
        },
    });

    const onOpenDialog = () => setIsOpenDialog(true);

    const onCloseDialog = () => setIsOpenDialog(false);

    return (
        <Box sx={{ mb: 0, mt: 1 }}>
            <Typography textAlign={'center'} variant="h4">
                {t('auth.signup.title')}
            </Typography>
            <Box
                component="form"
                onSubmit={handleSubmit}
                noValidate
            >
                <TextField
                    margin="dense"
                    required
                    variant="outlined"
                    fullWidth
                    id="email"
                    label={t('auth.signup.email')}
                    name="email"
                    autoComplete="email"
                    value={values.email}
                    onChange={handleChange('email')}
                    onBlur={handleBlur('email')}
                    helperText={touched.email ? errors.email : null}
                    error={touched.email && Boolean(errors.email)}
                />
                <TextField
                    margin="dense"
                    required
                    variant="outlined"
                    fullWidth
                    name="password"
                    label={t('auth.signup.password')}
                    type="password"
                    id="password"
                    autoComplete="current-password"
                    value={values.password}
                    onChange={handleChange('password')}
                    onBlur={handleBlur('password')}
                    helperText={touched.password ? errors.password : null}
                    error={touched.password && Boolean(errors.password)}
                />
                <TextField
                    margin="dense"
                    required
                    variant="outlined"
                    fullWidth
                    name="password"
                    label={t('auth.signup.repeat_password')}
                    type="password"
                    id="confirm_password"
                    autoComplete="current-password"
                    value={values.confirm_password}
                    onChange={handleChange('confirm_password')}
                    onBlur={handleBlur('confirm_password')}
                    helperText={
                        touched.confirm_password
                            ? errors.confirm_password
                            : null
                    }
                    error={
                        touched.confirm_password &&
                        Boolean(errors.confirm_password)
                    }
                />
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'baseline',
                    }}
                >
                    <FormControlLabel
                        control={
                            <Checkbox
                                checked={values.privacy_policy}
                                onChange={handleChange('privacy_policy')}
                            />
                        }
                        label={t('auth.signup.agree')}
                    />
                    <Typography
                        variant="body1"
                        component="span"
                        color="primary"
                        className={styles.linkedSpan}
                        onClick={onOpenDialog}
                    >
                        {t('auth.signup.privacy_policy')}
                    </Typography>
                </Box>
                <Button
                    type="submit"
                    fullWidth
                    variant="contained"
                    color="primary"
                    sx={{ mt: 1, mb: 1 }}
                    disabled={!values.privacy_policy}
                >
                    {t('auth.signup.submit_button')}
                </Button>
            </Box>
            <Dialog open={isOpenDialog} onClose={onCloseDialog}>
                <PrivacyPolicy />
            </Dialog>
        </Box>
    );
};

export default SignUp;
