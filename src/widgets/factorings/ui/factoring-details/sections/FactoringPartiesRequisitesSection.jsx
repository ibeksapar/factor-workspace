import {
    Box,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableRow,
    Typography,
} from '@mui/material';

function PartyDataTable({ rows }) {
    return (
        <TableContainer component={Box}>
            <Table size='small'>
                <TableBody>
                    {rows.map((row) => (
                        <TableRow key={row.label}>
                            <TableCell
                                sx={{
                                    width: '42%',
                                    color: 'text.secondary',
                                    fontSize: 13,
                                    borderBottom: '1px solid',
                                    borderColor: 'divider',
                                    pl: 0,
                                }}
                            >
                                {row.label}:
                            </TableCell>

                            <TableCell
                                sx={{
                                    fontSize: 13,
                                    fontWeight: 500,
                                    borderBottom: '1px solid',
                                    borderColor: 'divider',
                                    pr: 0,
                                }}
                            >
                                {row.value || 'Не указан'}
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </TableContainer>
    );
}

export function FactoringPartiesRequisitesSection({ factoring }) {
    const customer = factoring.customer || {};
    const forwarder = factoring.forwarder || {};

    const customerRows = [
        {
            label: 'Компания',
            value:
                customer.company_name || customer.companyName || customer.name,
        },
        {
            label: 'БИН',
            value: customer.bin || customer.company_bin,
        },
        {
            label: 'ФИО',
            value: customer.fio || customer.fullname || customer.fullName,
        },
        {
            label: 'Email',
            value: customer.personEmail || customer.email,
        },
        {
            label: 'ИИН',
            value: customer.personIin || customer.iin,
        },
        {
            label: 'Номер',
            value: customer.phone,
        },
        {
            label: 'Адрес компании',
            value: customer.companyAddress || customer.company_address,
        },
    ];

    const forwarderRows = [
        {
            label: 'Компания',
            value:
                forwarder.company_name ||
                forwarder.companyName ||
                forwarder.name,
        },
        {
            label: 'БИН',
            value: forwarder.bin || forwarder.company_bin,
        },
        {
            label: 'ФИО',
            value: forwarder.fio || forwarder.fullname || forwarder.fullName,
        },
        {
            label: 'Email',
            value: forwarder.personEmail || forwarder.email,
        },
        {
            label: 'ИИН',
            value: forwarder.personIin || forwarder.iin,
        },
        {
            label: 'Номер',
            value: forwarder.phone,
        },
        {
            label: 'Адрес компании',
            value: forwarder.companyAddress || forwarder.company_address,
        },
    ];

    return (
        <Box
            sx={{
                p: 2,
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 3,
                backgroundColor: 'grey.50',
            }}
        >
            <Typography
                sx={{
                    fontSize: 15,
                    fontWeight: 600,
                    mb: 2,
                }}
            >
                Реквизиты сторон
            </Typography>

            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: {
                        xs: '1fr',
                        md: 'repeat(2, minmax(0, 1fr))',
                    },
                    gap: 2,
                }}
            >
                <Box
                    sx={{
                        p: 1.5,
                        borderRadius: 2,
                        backgroundColor: 'background.paper',
                        border: '1px solid',
                        borderColor: 'divider',
                    }}
                >
                    <Typography
                        sx={{
                            fontSize: 14,
                            fontWeight: 600,
                            mb: 1,
                        }}
                    >
                        Заказчик
                    </Typography>

                    <PartyDataTable rows={customerRows} />
                </Box>

                <Box
                    sx={{
                        p: 1.5,
                        borderRadius: 2,
                        backgroundColor: 'background.paper',
                        border: '1px solid',
                        borderColor: 'divider',
                    }}
                >
                    <Typography
                        sx={{
                            fontSize: 14,
                            fontWeight: 600,
                            mb: 1,
                        }}
                    >
                        Экспедитор
                    </Typography>

                    <PartyDataTable rows={forwarderRows} />
                </Box>
            </Box>
        </Box>
    );
}
