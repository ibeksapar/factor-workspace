import { api } from '../../../api/api';

export async function fetchFactorings({ page = 1, perPage = 10 } = {}) {
    const response = await api.get('/factor/v1/factorings', {
        params: {
            page,
            per_page: perPage,
        },
    });

    return response.data;
}

export async function fetchFactoringByIndex(factoringIndex) {
    const response = await api.get(
        `/factor/v1/factoring/${encodeURIComponent(factoringIndex)}`,
    );

    return response.data;
}

export async function createFactoring(payload) {
    const response = await api.post('/factor/v1/factoring/create', payload);

    return response.data;
}

export async function fetchFactoringLeads({ page = 1, perPage = 100 } = {}) {
    const response = await api.get('/factor/v1/leads', {
        params: {
            page,
            per_page: perPage,
        },
    });

    return response.data;
}

export async function fetchFactoringLeadById(leadId) {
    const response = await api.get(
        `/factor/v1/lead/${encodeURIComponent(leadId)}`,
    );

    return response.data;
}

export async function cancelFactoring(factoringIndex) {
    const response = await api.post(
        `/factor/v1/factoring/${encodeURIComponent(factoringIndex)}/cancel`,
    );

    return response.data;
}

export async function finishFactoring(factoringIndex) {
    const response = await api.post(
        `/factor/v1/factoring/${encodeURIComponent(factoringIndex)}/finish`,
    );

    return response.data;
}

export async function updateFactoring(factoringIndex, payload) {
    const response = await api.post(
        `/factor/v1/factoring/${encodeURIComponent(factoringIndex)}/update`,
        payload,
    );

    return response.data;
}
