import { api } from '../../../api/api';

export async function fetchFactorNotificationsApi({
    page = 1,
    perPage = 20,
} = {}) {
    const response = await api.get('/factor/v1/notifications', {
        params: {
            page,
            per_page: perPage,
        },
    });

    return response.data;
}

export async function fetchFactorNotificationByIdApi(notificationId) {
    const response = await api.get(
        `/factor/v1/notifications/${encodeURIComponent(notificationId)}`,
    );

    return response.data;
}
