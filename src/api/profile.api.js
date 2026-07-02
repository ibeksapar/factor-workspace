import { api } from './api';

export async function fetchFactorProfile() {
    const response = await api.get('/factor/v1/profile/get');

    return response.data;
}

export async function updateFactorProfile(payload) {
    const response = await api.post('/factor/v1/profile/update', payload);

    return response.data;
}

export async function uploadFactorAvatar(file) {
    const formData = new FormData();

    formData.append('file', file);
    formData.append('name', file.name);

    const response = await api.post(
        '/factor/profile/v1/avatar/upload',
        formData,
        {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        },
    );

    return response.data;
}

export async function deleteFactorAvatar() {
    const response = await api.delete('/factor/profile/v1/avatar');

    return response.data;
}
