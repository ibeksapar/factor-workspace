import { useEffect, useState } from 'react';

import {
    Alert,
    Box,
    Button,
    Container,
    Paper,
    Stack,
    TextField,
    Typography,
} from '@mui/material';

import {
    initialProfileForm,
    mapProfileFormToChangedApi,
    mapProfileFromApi,
    validateProfileForm,
} from '../../widgets/profile/model/profile-form.helpers';

import {
    deleteFactorAvatar,
    fetchFactorProfile,
    updateFactorProfile,
    uploadFactorAvatar,
} from '../../api/profile.api';
import { ProfilePhotoUploader } from '../../widgets/profile/ui/ProfilePhotoUploader';
import {
    getAvatarFromUploadResponse,
    notifyProfilePhotoUpdated,
} from '../../widgets/profile/model/profile-photo.helpers';
import { notifySuccess } from '../../widgets/notifications/model/notifications.store';

export function ProfilePage() {
    const [form, setForm] = useState(initialProfileForm);
    const [initialLoadedForm, setInitialLoadedForm] =
        useState(initialProfileForm);

    const [errors, setErrors] = useState({});
    const [isSaving, setIsSaving] = useState(false);
    const [submitError, setSubmitError] = useState('');
    const [submitSuccess, setSubmitSuccess] = useState('');

    const [isProfileLoading, setIsProfileLoading] = useState(false);
    const [profileLoadError, setProfileLoadError] = useState('');

    const [profilePhoto, setProfilePhoto] = useState('');
    const [initialProfilePhoto, setInitialProfilePhoto] = useState('');
    const [profilePhotoError, setProfilePhotoError] = useState('');
    const [profilePhotoFile, setProfilePhotoFile] = useState(null);
    const [shouldDeleteProfilePhoto, setShouldDeleteProfilePhoto] =
        useState(false);

    function handleChange(event) {
        const { name, value } = event.target;

        setForm((prevForm) => ({
            ...prevForm,
            [name]: value,
        }));

        setErrors((prevErrors) => ({
            ...prevErrors,
            [name]: '',
        }));

        setSubmitError('');
        setSubmitSuccess('');
    }

    async function handleSubmit(event) {
        event.preventDefault();

        const nextErrors = validateProfileForm(form);

        setErrors(nextErrors);

        if (Object.keys(nextErrors).length > 0) {
            return;
        }

        if (profilePhotoError) {
            return;
        }

        const payload = mapProfileFormToChangedApi(form, initialLoadedForm);

        const hasProfileChanges = Object.keys(payload).length > 0;
        const hasPhotoUpload = Boolean(profilePhotoFile);
        const hasPhotoDelete = shouldDeleteProfilePhoto;

        if (!hasProfileChanges && !hasPhotoUpload && !hasPhotoDelete) {
            setSubmitError('Нет изменений для сохранения');
            return;
        }

        try {
            setIsSaving(true);
            setSubmitError('');

            if (hasProfileChanges) {
                await updateFactorProfile(payload);
            }

            let nextAvatar = profilePhoto;

            if (hasPhotoDelete) {
                await deleteFactorAvatar();

                nextAvatar = '';

                notifyProfilePhotoUpdated('');
            }

            if (hasPhotoUpload) {
                const uploadResponse =
                    await uploadFactorAvatar(profilePhotoFile);
                const updatedProfile = await fetchFactorProfile();

                nextAvatar =
                    updatedProfile?.avatar ||
                    getAvatarFromUploadResponse(uploadResponse, profilePhoto);

                notifyProfilePhotoUpdated(nextAvatar);
            }

            const nextInitialForm = {
                ...form,
                currentPassword: '',
                newPassword: '',
                newPasswordConfirm: '',
            };

            setInitialLoadedForm(nextInitialForm);
            setInitialProfilePhoto(nextAvatar);
            setProfilePhoto(nextAvatar);
            setProfilePhotoFile(null);
            setShouldDeleteProfilePhoto(false);
            setForm(nextInitialForm);

            notifySuccess('Профиль успешно обновлен');
        } catch (error) {
            setSubmitError(
                error.response?.data?.message ||
                    error.response?.data?.error ||
                    error.message ||
                    'Не удалось обновить профиль',
            );
        } finally {
            setIsSaving(false);
        }
    }

    useEffect(() => {
        let isCancelled = false;

        async function loadProfile() {
            try {
                setIsProfileLoading(true);
                setProfileLoadError('');

                const profile = await fetchFactorProfile();

                if (!isCancelled) {
                    const mappedProfile = mapProfileFromApi(profile);
                    const avatar = profile?.avatar || '';

                    setForm(mappedProfile);
                    setInitialLoadedForm(mappedProfile);

                    setProfilePhoto(avatar);
                    setInitialProfilePhoto(avatar);
                    setProfilePhotoFile(null);
                    setProfilePhotoError('');
                    setShouldDeleteProfilePhoto(false);

                    setErrors({});
                    setSubmitError('');
                }
            } catch (error) {
                if (!isCancelled) {
                    setProfileLoadError(
                        error.response?.data?.message ||
                            error.message ||
                            'Не удалось загрузить профиль',
                    );
                }
            } finally {
                if (!isCancelled) {
                    setIsProfileLoading(false);
                }
            }
        }

        loadProfile();

        return () => {
            isCancelled = true;
        };
    }, []);

    return (
        <Container maxWidth='md' sx={{ py: 3 }}>
            <Paper
                component='form'
                onSubmit={handleSubmit}
                sx={{
                    p: {
                        xs: 2,
                        sm: 3,
                    },
                    borderRadius: 3,
                }}
            >
                <Stack spacing={3}>
                    <Box>
                        <Typography variant='h6' fontWeight={600}>
                            Профиль
                        </Typography>

                        <Typography color='text.secondary' fontSize={14}>
                            Данные факторинговой компании и контактного лица
                        </Typography>
                    </Box>

                    {isProfileLoading && (
                        <Alert severity='info'>Загрузка профиля...</Alert>
                    )}

                    {profileLoadError && (
                        <Alert severity='error'>{profileLoadError}</Alert>
                    )}

                    {submitError && (
                        <Alert severity='error'>{submitError}</Alert>
                    )}

                    {submitSuccess && (
                        <Alert severity='success'>{submitSuccess}</Alert>
                    )}

                    <ProfilePhotoUploader
                        value={profilePhoto}
                        error={profilePhotoError}
                        disabled={isSaving || isProfileLoading}
                        onChange={(nextPhoto, file) => {
                            setProfilePhoto(nextPhoto);
                            setProfilePhotoFile(file);
                            setShouldDeleteProfilePhoto(false);
                            setProfilePhotoError('');
                            setSubmitError('');
                            setSubmitSuccess('');
                        }}
                        onRemove={() => {
                            setProfilePhoto('');
                            setProfilePhotoFile(null);
                            setShouldDeleteProfilePhoto(true);
                            setProfilePhotoError('');
                            setSubmitError('');
                            setSubmitSuccess('');
                        }}
                        onError={setProfilePhotoError}
                    />

                    <Stack spacing={2}>
                        <Typography fontWeight={600}>
                            Компания и реквизиты
                        </Typography>

                        <TextField
                            name='companyName'
                            label='Название компании'
                            value={form.companyName}
                            onChange={handleChange}
                            error={Boolean(errors.companyName)}
                            helperText={errors.companyName}
                            fullWidth
                        />

                        <TextField
                            name='companyBin'
                            label='БИН компании'
                            value={form.companyBin}
                            onChange={handleChange}
                            error={Boolean(errors.companyBin)}
                            helperText={errors.companyBin}
                            fullWidth
                        />

                        <TextField
                            name='companyBik'
                            label='БИК компании'
                            value={form.companyBik}
                            onChange={handleChange}
                            error={Boolean(errors.companyBik)}
                            helperText={errors.companyBik}
                            fullWidth
                        />

                        <TextField
                            name='companyAccount'
                            label='Расчетный счет'
                            value={form.companyAccount}
                            onChange={handleChange}
                            error={Boolean(errors.companyAccount)}
                            helperText={errors.companyAccount}
                            fullWidth
                        />

                        <TextField
                            name='companyAddress'
                            label='Адрес компании'
                            value={form.companyAddress}
                            onChange={handleChange}
                            error={Boolean(errors.companyAddress)}
                            helperText={errors.companyAddress}
                            fullWidth
                        />
                    </Stack>

                    <Stack spacing={2}>
                        <Typography fontWeight={600}>
                            Контактное лицо
                        </Typography>

                        <TextField
                            name='fio'
                            label='ФИО'
                            value={form.fio}
                            onChange={handleChange}
                            error={Boolean(errors.fio)}
                            helperText={errors.fio}
                            fullWidth
                        />

                        <TextField
                            name='phone'
                            label='Телефон'
                            value={form.phone}
                            onChange={handleChange}
                            error={Boolean(errors.phone)}
                            helperText={errors.phone}
                            fullWidth
                        />

                        <TextField
                            name='email'
                            label='Email'
                            value={form.email}
                            onChange={handleChange}
                            error={Boolean(errors.email)}
                            helperText={errors.email}
                            fullWidth
                        />
                    </Stack>

                    <Stack spacing={2}>
                        <Typography fontWeight={600}>Документ</Typography>

                        <TextField
                            name='documentNumber'
                            label='Номер документа'
                            value={form.documentNumber}
                            onChange={handleChange}
                            error={Boolean(errors.documentNumber)}
                            helperText={errors.documentNumber}
                            fullWidth
                        />

                        <TextField
                            name='issueCountry'
                            label='Страна документа'
                            value={form.issueCountry}
                            onChange={handleChange}
                            error={Boolean(errors.issueCountry)}
                            helperText={errors.issueCountry}
                            fullWidth
                        />
                    </Stack>

                    <Stack spacing={2}>
                        <Typography fontWeight={600}>Смена пароля</Typography>

                        <TextField
                            name='profileCurrentPassword'
                            label='Текущий пароль'
                            type='password'
                            value={form.currentPassword}
                            onChange={(event) => {
                                handleChange({
                                    target: {
                                        name: 'currentPassword',
                                        value: event.target.value,
                                    },
                                });
                            }}
                            error={Boolean(errors.currentPassword)}
                            helperText={errors.currentPassword}
                            fullWidth
                            autoComplete='new-password'
                            inputProps={{
                                autoComplete: 'new-password',
                                readOnly: true,
                                onFocus: (event) => {
                                    event.target.removeAttribute('readonly');
                                },
                            }}
                        />

                        <TextField
                            name='newPassword'
                            label='Новый пароль'
                            type='password'
                            value={form.newPassword}
                            onChange={handleChange}
                            error={Boolean(errors.newPassword)}
                            helperText={errors.newPassword}
                            fullWidth
                            autoComplete='new-password'
                            inputProps={{
                                autoComplete: 'new-password',
                            }}
                        />

                        <TextField
                            name='newPasswordConfirm'
                            label='Повторите новый пароль'
                            type='password'
                            value={form.newPasswordConfirm}
                            onChange={handleChange}
                            error={Boolean(errors.newPasswordConfirm)}
                            helperText={errors.newPasswordConfirm}
                            fullWidth
                            autoComplete='new-password'
                            inputProps={{
                                autoComplete: 'new-password',
                            }}
                        />
                    </Stack>

                    <Box>
                        <Button
                            type='submit'
                            variant='contained'
                            disabled={isSaving || isProfileLoading}
                        >
                            {isSaving ? 'Сохранение...' : 'Сохранить'}
                        </Button>
                    </Box>
                </Stack>
            </Paper>
        </Container>
    );
}
