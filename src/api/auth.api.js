import { api } from './api';

export async function logoutApi() {
    const response = await api.post('/auth/v1/logout');

    return response.data;
}
