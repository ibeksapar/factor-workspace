import { api } from '../../../api/api';

export async function fetchNotificationWsTokenApi({ signal } = {}) {
    const response = await api.get('/notif/v1/token', {
        signal,
    });

    return response.data;
}
