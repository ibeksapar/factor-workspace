import PropTypes from 'prop-types';
import { useCallback, useEffect, useMemo, useState } from 'react';

import {
    cancelFactoring,
    createFactoring,
    fetchFactoringByIndex,
    fetchFactoringLeadById,
    fetchFactorings,
    finishFactoring,
    updateFactoring,
} from '../api/factorings.api';

import { FactoringsContext } from './FactoringsContext';
import {
    notificationDomainEventNames,
    subscribeToNotificationDomainEvent,
} from '../../notifications/model/notification-domain-events';

const PER_PAGE = 10;

function getFactoringLeadId(factoring) {
    return (
        factoring?.lead?.id ||
        factoring?.lead?._id ||
        factoring?.lead_id ||
        factoring?.leadId ||
        ''
    );
}

function unwrapLeadResponse(response) {
    return response?.data || response?.result || response?.lead || response;
}

function hasFactoringIndex(factoring) {
    return factoring?.index || factoring?.index === 0;
}

export function FactoringsProvider({ children }) {
    const [factorings, setFactorings] = useState([]);
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);

    const [isLoading, setIsLoading] = useState(false);
    const [loadError, setLoadError] = useState('');

    const [selectedFactoring, setSelectedFactoring] = useState(null);
    const [isDetailsOpen, setIsDetailsOpen] = useState(false);
    const [isDetailsLoading, setIsDetailsLoading] = useState(false);
    const [detailsError, setDetailsError] = useState('');

    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [isCreating, setIsCreating] = useState(false);
    const [createError, setCreateError] = useState('');
    const [createSuccess, setCreateSuccess] = useState('');

    const [isActionLoading, setIsActionLoading] = useState(false);
    const [actionError, setActionError] = useState('');

    const pageCount = Math.max(1, Math.ceil(total / PER_PAGE));

    const loadFactorings = useCallback(
        async (nextPage = 1, { withLoader = true } = {}) => {
            try {
                if (withLoader) {
                    setIsLoading(true);
                }

                setLoadError('');

                const response = await fetchFactorings({
                    page: nextPage,
                    perPage: PER_PAGE,
                });

                setFactorings(
                    Array.isArray(response?.data) ? response.data : [],
                );
                setTotal(Number(response?.total || 0));
                setPage(Number(response?.page || nextPage));
            } catch (error) {
                setLoadError(
                    error.response?.data?.message ||
                        error.response?.data?.error ||
                        error.message ||
                        'Не удалось загрузить факторинг-покупки',
                );
            } finally {
                if (withLoader) {
                    setIsLoading(false);
                }
            }
        },
        [],
    );

    const loadFactoringDetailsWithLead = useCallback(
        async (factoringIndex, fallbackLead = null) => {
            const details = await fetchFactoringByIndex(factoringIndex);

            const leadId = getFactoringLeadId(details);

            if (!leadId) {
                return details;
            }

            if (fallbackLead) {
                const fallbackLeadId =
                    fallbackLead?.id ||
                    fallbackLead?._id ||
                    fallbackLead?.lead_id;

                if (fallbackLeadId === leadId) {
                    return {
                        ...details,
                        lead: fallbackLead,
                    };
                }
            }

            try {
                const leadResponse = await fetchFactoringLeadById(leadId);
                const lead = unwrapLeadResponse(leadResponse);

                return {
                    ...details,
                    lead,
                };
            } catch (leadError) {
                console.error('[factor factoring lead load error]', leadError);

                return details;
            }
        },
        [],
    );

    const handleOpenCreateDialog = useCallback(() => {
        setIsCreateOpen(true);
        setCreateError('');
        setCreateSuccess('');
    }, []);

    const handleCloseCreateDialog = useCallback(() => {
        if (isCreating) {
            return;
        }

        setIsCreateOpen(false);
        setCreateError('');
    }, [isCreating]);

    const handleCloseDetails = useCallback(() => {
        setIsDetailsOpen(false);
        setSelectedFactoring(null);
        setDetailsError('');
        setActionError('');
    }, []);

    const handleCreateFactoring = useCallback(
        async (payload) => {
            try {
                setIsCreating(true);
                setCreateError('');
                setCreateSuccess('');

                await createFactoring(payload);

                setIsCreateOpen(false);
                setCreateSuccess('Факторинг успешно создан');

                await loadFactorings(1);
            } catch (error) {
                setCreateError(
                    error.response?.data?.message ||
                        error.response?.data?.error ||
                        error.message ||
                        'Не удалось создать факторинг',
                );
            } finally {
                setIsCreating(false);
            }
        },
        [loadFactorings],
    );

    const handleOpenDetails = useCallback(
        async (factoring) => {
            if (!hasFactoringIndex(factoring)) {
                return;
            }

            try {
                setIsDetailsOpen(true);
                setSelectedFactoring(null);
                setDetailsError('');
                setActionError('');
                setIsDetailsLoading(true);

                const details = await loadFactoringDetailsWithLead(
                    factoring.index,
                );

                setSelectedFactoring(details);
            } catch (error) {
                setDetailsError(
                    error.response?.data?.message ||
                        error.response?.data?.error ||
                        error.message ||
                        'Не удалось загрузить детали факторинга',
                );
            } finally {
                setIsDetailsLoading(false);
            }
        },
        [loadFactoringDetailsWithLead],
    );

    const refreshSelectedFactoring = useCallback(
        async (factoringIndex) => {
            const updatedFactoring = await loadFactoringDetailsWithLead(
                factoringIndex,
                selectedFactoring?.lead,
            );

            setSelectedFactoring(updatedFactoring);
            await loadFactorings(page);
        },
        [loadFactoringDetailsWithLead, loadFactorings, page, selectedFactoring],
    );

    const handleCancelFactoring = useCallback(async () => {
        if (!hasFactoringIndex(selectedFactoring)) {
            return;
        }

        const confirmed = window.confirm(
            'Вы уверены, что хотите отменить этот факторинг?',
        );

        if (!confirmed) {
            return;
        }

        try {
            setIsActionLoading(true);
            setActionError('');

            await cancelFactoring(selectedFactoring.index);
            await refreshSelectedFactoring(selectedFactoring.index);
        } catch (error) {
            setActionError(
                error.response?.data?.message ||
                    error.response?.data?.error ||
                    error.message ||
                    'Не удалось отменить факторинг',
            );
        } finally {
            setIsActionLoading(false);
        }
    }, [refreshSelectedFactoring, selectedFactoring]);

    const handleFinishFactoring = useCallback(async () => {
        if (!hasFactoringIndex(selectedFactoring)) {
            return;
        }

        const confirmed = window.confirm(
            'Подтвердить оплату и завершить факторинг?',
        );

        if (!confirmed) {
            return;
        }

        try {
            setIsActionLoading(true);
            setActionError('');

            await finishFactoring(selectedFactoring.index);
            await refreshSelectedFactoring(selectedFactoring.index);
        } catch (error) {
            setActionError(
                error.response?.data?.message ||
                    error.response?.data?.error ||
                    error.message ||
                    'Не удалось завершить факторинг',
            );
        } finally {
            setIsActionLoading(false);
        }
    }, [refreshSelectedFactoring, selectedFactoring]);

    const handleUpdateFactoring = useCallback(
        async (payload) => {
            if (!hasFactoringIndex(selectedFactoring)) {
                return;
            }

            try {
                setIsActionLoading(true);
                setActionError('');

                await updateFactoring(selectedFactoring.index, payload);
                await refreshSelectedFactoring(selectedFactoring.index);
            } catch (error) {
                setActionError(
                    error.response?.data?.message ||
                        error.response?.data?.error ||
                        error.message ||
                        'Не удалось обновить факторинг',
                );
            } finally {
                setIsActionLoading(false);
            }
        },
        [refreshSelectedFactoring, selectedFactoring],
    );

    useEffect(() => {
        loadFactorings(page, { withLoader: true });
    }, [loadFactorings, page]);

    useEffect(() => {
        return subscribeToNotificationDomainEvent(
            notificationDomainEventNames.factoringsChanged,
            () => {
                loadFactorings(page, { withLoader: false });

                if (
                    isDetailsOpen &&
                    selectedFactoring?.index !== undefined &&
                    selectedFactoring?.index !== null
                ) {
                    loadFactoringDetailsWithLead(
                        selectedFactoring.index,
                        selectedFactoring.lead,
                    )
                        .then((updatedFactoring) => {
                            setSelectedFactoring(updatedFactoring);
                        })
                        .catch((error) => {
                            console.error(
                                'Не удалось обновить детали факторинга после уведомления:',
                                error,
                            );
                        });
                }
            },
        );
    }, [
        loadFactorings,
        page,
        isDetailsOpen,
        selectedFactoring?.index,
        selectedFactoring?.lead,
        loadFactoringDetailsWithLead,
    ]);

    const value = useMemo(
        () => ({
            factorings,
            page,
            total,
            pageCount,
            perPage: PER_PAGE,

            isLoading,
            loadError,

            selectedFactoring,
            isDetailsOpen,
            isDetailsLoading,
            detailsError,

            isCreateOpen,
            isCreating,
            createError,
            createSuccess,

            isActionLoading,
            actionError,

            loadFactorings,
            handleOpenCreateDialog,
            handleCloseCreateDialog,
            handleCreateFactoring,

            handleOpenDetails,
            handleCloseDetails,

            handleCancelFactoring,
            handleFinishFactoring,
            handleUpdateFactoring,
        }),
        [
            factorings,
            page,
            total,
            pageCount,
            isLoading,
            loadError,
            selectedFactoring,
            isDetailsOpen,
            isDetailsLoading,
            detailsError,
            isCreateOpen,
            isCreating,
            createError,
            createSuccess,
            isActionLoading,
            actionError,
            loadFactorings,
            handleOpenCreateDialog,
            handleCloseCreateDialog,
            handleCreateFactoring,
            handleOpenDetails,
            handleCloseDetails,
            handleCancelFactoring,
            handleFinishFactoring,
            handleUpdateFactoring,
        ],
    );

    return (
        <FactoringsContext.Provider value={value}>
            {children}
        </FactoringsContext.Provider>
    );
}

FactoringsProvider.propTypes = {
    children: PropTypes.node.isRequired,
};
