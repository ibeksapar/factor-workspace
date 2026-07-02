import { useEffect, useMemo, useState } from 'react';

import {
    Alert,
    Autocomplete,
    Box,
    Button,
    Chip,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Stack,
    TextField,
    Typography,
} from '@mui/material';

import { fetchFactoringLeads } from '../api/factorings.api';

import {
    getCargoLabel,
    getForwarderLabel,
    getLeadDebCurrency,
    getLeadDebSumm,
    getLeadId,
    getLeadOptionLabel,
    initialCreateFactoringForm,
    mapCreateFactoringFormToApi,
    normalizeLeadsResponse,
    validateCreateFactoringForm,
} from '../model/factoring-form.helpers';
import { formatMoney } from '../model/factorings.helpers';

export function CreateFactoringModal({
    open,
    loading,
    error,
    onClose,
    onSubmit,
}) {
    const [form, setForm] = useState(initialCreateFactoringForm);
    const [errors, setErrors] = useState({});

    const [selectedLead, setSelectedLead] = useState(null);
    const [leadInputValue, setLeadInputValue] = useState('');
    const [leads, setLeads] = useState([]);
    const [isLeadsLoading, setIsLeadsLoading] = useState(false);
    const [leadsSearchError, setLeadsSearchError] = useState('');

    const leadOptions = useMemo(() => {
        if (
            selectedLead &&
            !leads.some((lead) => getLeadId(lead) === getLeadId(selectedLead))
        ) {
            return [selectedLead, ...leads];
        }

        return leads;
    }, [leads, selectedLead]);

    function handleLeadChange(_, newValue, reason) {
        if (reason === 'clear' || !newValue) {
            setSelectedLead(null);
            setLeadInputValue('');
            return;
        }

        setSelectedLead(newValue);
        setLeadInputValue(getLeadOptionLabel(newValue));

        setErrors((prevErrors) => ({
            ...prevErrors,
            lead: '',
            debSumm: '',
            debCurrency: '',
        }));
    }

    function resetForm() {
        setForm(initialCreateFactoringForm);
        setErrors({});
        setSelectedLead(null);
        setLeadInputValue('');
        setLeads([]);
        setLeadsSearchError('');
    }

    function handleClose() {
        if (loading) {
            return;
        }

        resetForm();
        onClose();
    }

    async function handleSubmit(event) {
        event.preventDefault();

        const nextErrors = validateCreateFactoringForm(form, selectedLead);

        setErrors(nextErrors);

        if (Object.keys(nextErrors).length > 0) {
            return;
        }

        const payload = mapCreateFactoringFormToApi(form, selectedLead);

        await onSubmit(payload);

        resetForm();
    }

    useEffect(() => {
        if (!open) {
            return;
        }

        let isCancelled = false;

        async function loadLeads() {
            try {
                setIsLeadsLoading(true);
                setLeadsSearchError('');

                const response = await fetchFactoringLeads({
                    page: 1,
                    perPage: 100,
                });

                if (!isCancelled) {
                    setLeads(normalizeLeadsResponse(response));
                }
            } catch (loadError) {
                if (!isCancelled) {
                    setLeads([]);
                    setLeadsSearchError(
                        loadError.response?.data?.message ||
                            loadError.response?.data?.error ||
                            loadError.message ||
                            'Не удалось загрузить лиды',
                    );
                }
            } finally {
                if (!isCancelled) {
                    setIsLeadsLoading(false);
                }
            }
        }

        loadLeads();

        return () => {
            isCancelled = true;
        };
    }, [open]);

    return (
        <Dialog
            open={open}
            onClose={loading ? undefined : handleClose}
            fullWidth
            maxWidth='sm'
            slotProps={{
                paper: {
                    sx: {
                        borderRadius: 4,
                    },
                },
            }}
        >
            <DialogTitle
                sx={{
                    px: 3,
                    pt: 3,
                    pb: 1.5,
                }}
            >
                <Typography
                    sx={{
                        fontSize: {
                            xs: '18px',
                            sm: '20px',
                        },
                        fontWeight: 600,
                        lineHeight: 1.3,
                    }}
                >
                    Создать факторинг
                </Typography>

                <Typography
                    variant='body2'
                    color='text.secondary'
                    sx={{ mt: 0.5 }}
                >
                    Выберите лид и укажите параметры факторинга
                </Typography>
            </DialogTitle>

            <DialogContent sx={{ px: 3 }}>
                <Box component='form' onSubmit={handleSubmit} sx={{ pt: 1 }}>
                    <Stack spacing={2.5}>
                        {error && <Alert severity='error'>{error}</Alert>}

                        <Autocomplete
                            fullWidth
                            value={selectedLead}
                            inputValue={leadInputValue}
                            options={leadOptions}
                            loading={isLeadsLoading}
                            getOptionLabel={getLeadOptionLabel}
                            isOptionEqualToValue={(option, value) =>
                                getLeadId(option) === getLeadId(value)
                            }
                            filterOptions={(items, state) => {
                                const query = state.inputValue
                                    .trim()
                                    .toLowerCase();

                                if (!query) {
                                    return items;
                                }

                                return items.filter((item) => {
                                    const id = getLeadId(item).toLowerCase();
                                    const label =
                                        getLeadOptionLabel(item).toLowerCase();
                                    const cargo =
                                        getCargoLabel(item).toLowerCase();
                                    const forwarder =
                                        getForwarderLabel(item).toLowerCase();

                                    return (
                                        id.includes(query) ||
                                        label.includes(query) ||
                                        cargo.includes(query) ||
                                        forwarder.includes(query)
                                    );
                                });
                            }}
                            noOptionsText={
                                isLeadsLoading
                                    ? 'Загрузка лидов...'
                                    : 'Лиды не найдены'
                            }
                            loadingText='Загрузка лидов...'
                            onInputChange={(_, newInputValue, reason) => {
                                if (reason === 'reset') {
                                    setLeadInputValue(newInputValue);
                                    return;
                                }

                                if (reason === 'clear') {
                                    setSelectedLead(null);
                                    setLeadInputValue('');
                                    return;
                                }

                                setLeadInputValue(newInputValue);

                                if (
                                    selectedLead &&
                                    newInputValue !==
                                        getLeadOptionLabel(selectedLead)
                                ) {
                                    setSelectedLead(null);
                                }
                            }}
                            onChange={handleLeadChange}
                            renderOption={(optionProps, option) => {
                                const { key, ...listItemProps } = optionProps;

                                return (
                                    <Box
                                        key={key}
                                        component='li'
                                        {...listItemProps}
                                        sx={{
                                            display: 'flex',
                                            flexDirection: 'column',
                                            alignItems: 'flex-start',
                                            gap: 0.5,
                                            py: 1.2,
                                        }}
                                    >
                                        <Typography fontWeight={700}>
                                            {option.title ||
                                                option.label ||
                                                `Лид #${getLeadId(option)}`}
                                        </Typography>

                                        <Typography
                                            color='text.secondary'
                                            sx={{ fontSize: 13 }}
                                        >
                                            Груз: {getCargoLabel(option)}
                                        </Typography>

                                        {getForwarderLabel(option) && (
                                            <Typography
                                                color='text.secondary'
                                                sx={{ fontSize: 13 }}
                                            >
                                                Экспедитор:{' '}
                                                {getForwarderLabel(option)}
                                            </Typography>
                                        )}

                                        <Box
                                            sx={{
                                                display: 'flex',
                                                gap: 1,
                                                flexWrap: 'wrap',
                                                mt: 0.5,
                                            }}
                                        >
                                            {option.status && (
                                                <Chip
                                                    size='small'
                                                    label={option.status}
                                                    sx={{ height: 22 }}
                                                />
                                            )}

                                            <Chip
                                                size='small'
                                                label={formatMoney(
                                                    getLeadDebSumm(option),
                                                    getLeadDebCurrency(option),
                                                )}
                                                sx={{ height: 22 }}
                                            />
                                        </Box>
                                    </Box>
                                );
                            }}
                            renderInput={(params) => (
                                <TextField
                                    {...params}
                                    fullWidth
                                    label='Лид'
                                    placeholder='Введите город, груз или направление'
                                    error={Boolean(
                                        errors.lead || leadsSearchError,
                                    )}
                                    helperText={
                                        errors.lead ||
                                        leadsSearchError ||
                                        'Выберите лид для факторинга'
                                    }
                                />
                            )}
                        />

                        {selectedLead && (
                            <Box
                                sx={{
                                    p: 1.5,
                                    border: '1px solid',
                                    borderColor: 'divider',
                                    borderRadius: 2,
                                    backgroundColor: 'grey.50',
                                }}
                            >
                                <Stack spacing={1.25}>
                                    <Box
                                        sx={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'flex-start',
                                            gap: 1,
                                            flexWrap: 'wrap',
                                        }}
                                    >
                                        <Box sx={{ minWidth: 0 }}>
                                            <Typography fontWeight={700}>
                                                {selectedLead.title ||
                                                    selectedLead.label ||
                                                    `Лид #${getLeadId(selectedLead)}`}
                                            </Typography>

                                            <Typography
                                                color='text.secondary'
                                                sx={{ fontSize: 13, mt: 0.3 }}
                                            >
                                                Груз:{' '}
                                                {getCargoLabel(selectedLead)}
                                            </Typography>

                                            {getForwarderLabel(
                                                selectedLead,
                                            ) && (
                                                <Typography
                                                    color='text.secondary'
                                                    sx={{
                                                        fontSize: 13,
                                                        mt: 0.3,
                                                    }}
                                                >
                                                    Экспедитор:{' '}
                                                    {getForwarderLabel(
                                                        selectedLead,
                                                    )}
                                                </Typography>
                                            )}
                                        </Box>

                                        {selectedLead.status && (
                                            <Chip
                                                size='small'
                                                label={selectedLead.status}
                                                variant='outlined'
                                                sx={{
                                                    borderRadius: 999,
                                                }}
                                            />
                                        )}
                                    </Box>

                                    <Box
                                        sx={{
                                            display: 'grid',
                                            gridTemplateColumns: {
                                                xs: '1fr',
                                                sm: 'repeat(2, 1fr)',
                                            },
                                            gap: 1,
                                        }}
                                    >
                                        <Box
                                            sx={{
                                                p: 1.25,
                                                borderRadius: 2,
                                                backgroundColor:
                                                    'rgba(33, 150, 243, 0.08)',
                                                border: '1px solid',
                                                borderColor: 'primary.light',
                                            }}
                                        >
                                            <Typography
                                                color='text.secondary'
                                                sx={{ fontSize: 12, mb: 0.3 }}
                                            >
                                                Цена лида
                                            </Typography>

                                            <Typography
                                                sx={{
                                                    fontSize: 14,
                                                    fontWeight: 600,
                                                    color: 'primary.main',
                                                }}
                                            >
                                                {formatMoney(
                                                    getLeadDebSumm(
                                                        selectedLead,
                                                    ),
                                                    getLeadDebCurrency(
                                                        selectedLead,
                                                    ),
                                                )}
                                            </Typography>
                                        </Box>

                                        <Box
                                            sx={{
                                                p: 1.25,
                                                borderRadius: 2,
                                                backgroundColor:
                                                    'background.paper',
                                                border: '1px solid',
                                                borderColor: 'divider',
                                            }}
                                        >
                                            <Typography
                                                color='text.secondary'
                                                sx={{ fontSize: 12, mb: 0.3 }}
                                            >
                                                Lead ID
                                            </Typography>

                                            <Typography
                                                sx={{
                                                    fontSize: 14,
                                                    wordBreak: 'break-word',
                                                }}
                                            >
                                                {getLeadId(selectedLead)}
                                            </Typography>
                                        </Box>
                                    </Box>
                                </Stack>
                            </Box>
                        )}

                        {selectedLead && (
                            <Box
                                sx={{
                                    display: 'grid',
                                    gridTemplateColumns: {
                                        xs: '1fr',
                                        sm: 'repeat(2, 1fr)',
                                    },
                                    gap: 2,
                                }}
                            >
                                <TextField
                                    label='Дебиторская сумма'
                                    value={getLeadDebSumm(selectedLead)}
                                    fullWidth
                                    disabled
                                    error={Boolean(errors.debSumm)}
                                    helperText={errors.debSumm}
                                />

                                <TextField
                                    label='Валюта дебиторской суммы'
                                    value={getLeadDebCurrency(selectedLead)}
                                    fullWidth
                                    disabled
                                    error={Boolean(errors.debCurrency)}
                                    helperText={errors.debCurrency}
                                />
                            </Box>
                        )}

                        <button type='submit' hidden />
                    </Stack>
                </Box>
            </DialogContent>

            <DialogActions
                sx={{
                    px: 3,
                    pb: 3,
                    pt: 2,
                    justifyContent: 'flex-end',
                    gap: 1,
                }}
            >
                <Button onClick={handleClose} disabled={loading}>
                    Отмена
                </Button>

                <Button
                    variant='contained'
                    onClick={handleSubmit}
                    disabled={loading}
                >
                    {loading ? 'Создание...' : 'Создать факторинг'}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
