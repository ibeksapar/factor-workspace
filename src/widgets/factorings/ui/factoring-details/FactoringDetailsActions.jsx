import { Box, Button, Chip, DialogActions, Stack } from '@mui/material';

export function FactoringDetailsActions({
    factoring,
    isEditing,
    actionLoading,
    canCancel,
    canFinish,
    onSaveEdit,
    onCancelFactoring,
    onFinishFactoring,
    onClose,
}) {
    return (
        <DialogActions
            sx={{
                px: 3,
                pb: 3,
                pt: 2,
                justifyContent: 'space-between',
                gap: 1,
                flexWrap: 'wrap',
            }}
        >
            <Box>
                {factoring?.status === 'finished' && (
                    <Chip
                        label='Факторинг завершён'
                        color='success'
                        size='small'
                        sx={{
                            borderRadius: 999,
                            fontWeight: 600,
                        }}
                    />
                )}

                {factoring?.status === 'cancelled' && (
                    <Chip
                        label='Факторинг отменён'
                        color='error'
                        size='small'
                        sx={{
                            borderRadius: 999,
                            fontWeight: 600,
                        }}
                    />
                )}
            </Box>

            <Stack direction='row' spacing={1} useFlexGap flexWrap='wrap'>
                {!isEditing && canCancel && (
                    <Button
                        color='error'
                        variant='outlined'
                        onClick={onCancelFactoring}
                        disabled={actionLoading}
                    >
                        Отменить
                    </Button>
                )}

                {!isEditing && canFinish && (
                    <Button
                        variant='contained'
                        onClick={onFinishFactoring}
                        disabled={actionLoading}
                    >
                        {actionLoading ? 'Завершение...' : 'Подтвердить оплату'}
                    </Button>
                )}

                {isEditing && (
                    <Button
                        variant='contained'
                        onClick={onSaveEdit}
                        disabled={actionLoading}
                    >
                        {actionLoading ? 'Сохранение...' : 'Сохранить'}
                    </Button>
                )}

                <Button onClick={onClose} disabled={actionLoading}>
                    Закрыть
                </Button>
            </Stack>
        </DialogActions>
    );
}
