import { useCallback, useEffect, useState } from 'react';

import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  Pagination,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';

import ViewListRoundedIcon from '@mui/icons-material/ViewListRounded';
import GridViewRoundedIcon from '@mui/icons-material/GridViewRounded';

import {
  cancelFactoring,
  createFactoring,
  fetchFactoringByIndex,
  fetchFactoringLeadById,
  fetchFactorings,
  finishFactoring,
  updateFactoring,
} from '../../widgets/factorings/api/factorings.api';

import {
  formatDate,
  formatMoney,
  formatPercent,
  getCustomerName,
  getFactoringStatusColor,
  getFactoringStatusLabel,
  getForwarderName,
} from '../../widgets/factorings/model/factorings.helpers';
import { CreateFactoringModal } from '../../widgets/factorings/ui/CreateFactoringModal';
import { FactoringDetailsModal } from '../../widgets/factorings/ui/FactoringDetailsModal';
import { FactoringCardsList } from '../../widgets/factorings/ui/FactoringCardsList';

const PER_PAGE = 10;

const FACTORINGS_VIEW_MODES = {
  TABLE: 'table',
  CARDS: 'cards',
};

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

export function FactoringsPage() {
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

  const [viewMode, setViewMode] = useState(FACTORINGS_VIEW_MODES.CARDS);

  function handleViewModeChange(_, nextViewMode) {
    if (!nextViewMode) {
      return;
    }

    setViewMode(nextViewMode);
  }

  const loadFactorings = useCallback(async (nextPage = 1) => {
    try {
      setIsLoading(true);
      setLoadError('');

      const response = await fetchFactorings({
        page: nextPage,
        perPage: PER_PAGE,
      });

      setFactorings(Array.isArray(response?.data) ? response.data : []);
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
      setIsLoading(false);
    }
  }, []);

  async function loadFactoringDetailsWithLead(
    factoringIndex,
    fallbackLead = null,
  ) {
    const details = await fetchFactoringByIndex(factoringIndex);

    const leadId = getFactoringLeadId(details);

    if (!leadId) {
      return details;
    }

    if (fallbackLead) {
      const fallbackLeadId =
        fallbackLead?.id || fallbackLead?._id || fallbackLead?.lead_id;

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
  }

  function handleOpenCreateDialog() {
    setIsCreateOpen(true);
    setCreateError('');
    setCreateSuccess('');
  }

  function handleCloseCreateDialog() {
    if (isCreating) {
      return;
    }

    setIsCreateOpen(false);
    setCreateError('');
  }

  function handleCloseDetails() {
    setIsDetailsOpen(false);
    setSelectedFactoring(null);
    setDetailsError('');
    setActionError('');
  }

  function handlePageChange(_, nextPage) {
    loadFactorings(nextPage);
  }

  async function handleCreateFactoring(payload) {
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
  }

  async function handleOpenDetails(factoring) {
    try {
      setIsDetailsOpen(true);
      setSelectedFactoring(null);
      setDetailsError('');
      setActionError('');
      setIsDetailsLoading(true);

      const details = await loadFactoringDetailsWithLead(factoring.index);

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
  }

  async function refreshSelectedFactoring(factoringIndex) {
    const updatedFactoring = await loadFactoringDetailsWithLead(
      factoringIndex,
      selectedFactoring?.lead,
    );

    setSelectedFactoring(updatedFactoring);
    await loadFactorings(page);
  }

  async function handleCancelFactoring() {
    if (!selectedFactoring?.index && selectedFactoring?.index !== 0) {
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
  }

  async function handleFinishFactoring() {
    if (!selectedFactoring?.index && selectedFactoring?.index !== 0) {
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
  }

  async function handleUpdateFactoring(payload) {
    if (!selectedFactoring?.index && selectedFactoring?.index !== 0) {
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
  }

  useEffect(() => {
    loadFactorings(1);
  }, [loadFactorings]);

  return (
    <Container maxWidth='lg' sx={{ py: 3 }}>
      <Stack spacing={3}>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            gap: 2,
            alignItems: {
              xs: 'flex-start',
              sm: 'center',
            },
            flexDirection: {
              xs: 'column',
              sm: 'row',
            },
          }}
        >
          <Box>
            <Typography variant='h6' fontWeight={600}>
              Факторинг-покупки
            </Typography>

            <Typography color='text.secondary' fontSize={14}>
              Список заявок на факторинг
            </Typography>
          </Box>

          <Stack
            direction={{
              xs: 'column',
              sm: 'row',
            }}
            spacing={1}
            sx={{
              width: {
                xs: '100%',
                sm: 'auto',
              },
              alignItems: {
                xs: 'stretch',
                sm: 'center',
              },
            }}
          >
            <ToggleButtonGroup
              value={viewMode}
              exclusive
              onChange={handleViewModeChange}
              size='small'
              color='primary'
              aria-label='Переключение отображения факторингов'
              sx={{
                alignSelf: {
                  xs: 'stretch',
                  sm: 'auto',
                },
                '& .MuiToggleButton-root': {
                  px: 1.5,
                  minWidth: 40,
                },
              }}
            >
              <ToggleButton
                value={FACTORINGS_VIEW_MODES.TABLE}
                aria-label='Показать таблицей'
                title='Таблица'
              >
                <ViewListRoundedIcon fontSize='small' />
              </ToggleButton>

              <ToggleButton
                value={FACTORINGS_VIEW_MODES.CARDS}
                aria-label='Показать карточками'
                title='Карточки'
              >
                <GridViewRoundedIcon fontSize='small' />
              </ToggleButton>
            </ToggleButtonGroup>

            <Button variant='contained' onClick={handleOpenCreateDialog}>
              Создать факторинг
            </Button>
          </Stack>
        </Box>

        {loadError && <Alert severity='error'>{loadError}</Alert>}

        {createSuccess && <Alert severity='success'>{createSuccess}</Alert>}

        <Paper
          sx={{
            borderRadius: 3,
            overflow: 'hidden',
          }}
        >
          {isLoading ? (
            <Box
              sx={{
                minHeight: 240,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <CircularProgress />
            </Box>
          ) : (
            <>
              {viewMode === FACTORINGS_VIEW_MODES.TABLE ? (
                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>№</TableCell>
                        <TableCell>Дата</TableCell>
                        <TableCell>Заказчик</TableCell>
                        <TableCell>Экспедитор</TableCell>
                        <TableCell>Дебиторская сумма</TableCell>
                        <TableCell>Кредитная сумма</TableCell>
                        <TableCell>Ставка</TableCell>
                        <TableCell align='right'>Статус</TableCell>
                        <TableCell align='right'>Действия</TableCell>
                      </TableRow>
                    </TableHead>

                    <TableBody>
                      {factorings.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={9}>
                            <Box
                              sx={{
                                py: 4,
                                textAlign: 'center',
                              }}
                            >
                              <Typography color='text.secondary'>
                                Факторинг-покупки не найдены
                              </Typography>
                            </Box>
                          </TableCell>
                        </TableRow>
                      ) : (
                        factorings.map((factoring) => (
                          <TableRow
                            key={factoring.index}
                            hover
                            onClick={() => handleOpenDetails(factoring)}
                            sx={{
                              cursor: 'pointer',
                            }}
                          >
                            <TableCell>{factoring.index}</TableCell>

                            <TableCell>
                              {formatDate(factoring.created_at)}
                            </TableCell>

                            <TableCell>
                              <Stack spacing={0.5}>
                                <Typography fontSize={14}>
                                  {getCustomerName(factoring.customer)}
                                </Typography>

                                <Typography
                                  fontSize={12}
                                  color='text.secondary'
                                >
                                  БИН: {factoring.customer?.bin || '—'}
                                </Typography>
                              </Stack>
                            </TableCell>

                            <TableCell>
                              <Stack spacing={0.5}>
                                <Typography fontSize={14}>
                                  {getForwarderName(factoring.forwarder)}
                                </Typography>

                                <Typography
                                  fontSize={12}
                                  color='text.secondary'
                                >
                                  БИН: {factoring.forwarder?.company_bin || '—'}
                                </Typography>
                              </Stack>
                            </TableCell>

                            <TableCell>
                              {formatMoney(
                                factoring.deb_summ,
                                factoring.deb_currency,
                              )}
                            </TableCell>

                            <TableCell>
                              {formatMoney(
                                factoring.cred_summ,
                                factoring.currency,
                              )}
                            </TableCell>

                            <TableCell>
                              {formatPercent(factoring.proc_factor)}
                            </TableCell>

                            <TableCell align='right'>
                              <Chip
                                size='small'
                                label={getFactoringStatusLabel(
                                  factoring.status,
                                )}
                                color={getFactoringStatusColor(
                                  factoring.status,
                                )}
                              />
                            </TableCell>

                            <TableCell align='right'>
                              <Button
                                size='small'
                                variant='outlined'
                                onClick={(event) => {
                                  event.stopPropagation();
                                  handleOpenDetails(factoring);
                                }}
                              >
                                Подробнее
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
              ) : (
                <FactoringCardsList
                  factorings={factorings}
                  onOpenDetails={handleOpenDetails}
                />
              )}

              <Box
                sx={{
                  display: 'flex',
                  justifyContent:
                    viewMode === FACTORINGS_VIEW_MODES.TABLE
                      ? 'flex-end'
                      : 'center',
                  p: 2,
                  borderTop: '1px solid',
                  borderColor: 'divider',
                }}
              >
                <Pagination
                  page={page}
                  count={pageCount}
                  onChange={handlePageChange}
                  color='primary'
                  shape='rounded'
                />
              </Box>
            </>
          )}
        </Paper>
      </Stack>

      <FactoringDetailsModal
        open={isDetailsOpen}
        factoring={selectedFactoring}
        loading={isDetailsLoading}
        error={detailsError}
        actionLoading={isActionLoading}
        actionError={actionError}
        onClose={handleCloseDetails}
        onCancelFactoring={handleCancelFactoring}
        onFinishFactoring={handleFinishFactoring}
        onUpdateFactoring={handleUpdateFactoring}
      />

      <CreateFactoringModal
        open={isCreateOpen}
        loading={isCreating}
        error={createError}
        onClose={handleCloseCreateDialog}
        onSubmit={handleCreateFactoring}
      />
    </Container>
  );
}
