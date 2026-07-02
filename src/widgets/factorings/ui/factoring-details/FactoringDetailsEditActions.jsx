import { Box, Button } from '@mui/material';

export function FactoringDetailsEditActions({
    isEditing,
    canUpdate,
    actionLoading,
    onStartEdit,
    onCancelEdit,
}) {
    if (!canUpdate) {
        return null;
    }

    return (
        <Box
            sx={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: 1,
                mb: 2,
            }}
        >
            {isEditing ? (
                <Button onClick={onCancelEdit} disabled={actionLoading}>
                    Отмена
                </Button>
            ) : (
                <Button
                    variant='outlined'
                    onClick={onStartEdit}
                    disabled={actionLoading}
                >
                    Изменить
                </Button>
            )}
        </Box>
    );
}
