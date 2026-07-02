import { Box, MenuItem, TextField } from '@mui/material';
import { DetailSection } from '../components/DetailSection';
import { InfoBadge } from '../components/InfoBadge';
import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined';
import { formatMoney, formatPercent } from '../../../model/factorings.helpers';

const currencies = ['KZT', 'USD', 'EUR', 'RUB'];

export function FactoringFinanceSection({
    factoring,
    isEditing,
    editForm,
    onEditChange,
}) {
    return (
        <DetailSection
            icon={<AccountBalanceWalletOutlinedIcon />}
            title='Финансы'
        >
            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: {
                        xs: '1fr',
                        sm: 'repeat(2, 1fr)',
                        md: 'repeat(4, 1fr)',
                    },
                    gap: 1,
                }}
            >
                {isEditing ? (
                    <TextField
                        name='debSumm'
                        label='Дебиторская сумма'
                        value={editForm.debSumm}
                        onChange={onEditChange}
                        fullWidth
                        size='small'
                    />
                ) : (
                    <InfoBadge
                        label='Дебиторская сумма'
                        value={formatMoney(
                            factoring.deb_summ,
                            factoring.deb_currency,
                        )}
                        accent
                    />
                )}

                <InfoBadge
                    label='Кредитная сумма'
                    value={formatMoney(factoring.cred_summ, factoring.currency)}
                    accent
                />

                <InfoBadge
                    label='Ставка факторинга'
                    value={formatPercent(factoring.proc_factor)}
                />

                <InfoBadge
                    label='Сервисная ставка'
                    value={formatPercent(factoring.proc_service)}
                />

                {isEditing ? (
                    <TextField
                        select
                        name='debCurrency'
                        label='Валюта дебиторской суммы'
                        value={editForm.debCurrency}
                        onChange={onEditChange}
                        fullWidth
                        size='small'
                    >
                        {currencies.map((currency) => (
                            <MenuItem key={currency} value={currency}>
                                {currency}
                            </MenuItem>
                        ))}
                    </TextField>
                ) : (
                    <InfoBadge
                        label='Валюта дебиторской суммы'
                        value={factoring.deb_currency || 'KZT'}
                    />
                )}

                {isEditing ? (
                    <TextField
                        select
                        name='currency'
                        label='Валюта факторинга'
                        value={editForm.currency}
                        onChange={onEditChange}
                        fullWidth
                        size='small'
                    >
                        {currencies.map((currency) => (
                            <MenuItem key={currency} value={currency}>
                                {currency}
                            </MenuItem>
                        ))}
                    </TextField>
                ) : (
                    <InfoBadge
                        label='Валюта факторинга'
                        value={factoring.currency || 'KZT'}
                    />
                )}
            </Box>
        </DetailSection>
    );
}
