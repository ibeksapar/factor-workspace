import {
    Alert,
    Box,
    CircularProgress,
    Dialog,
    DialogContent,
    Stack,
} from '@mui/material';
import { FactoringDetailsHeader } from './factoring-details/FactoringDetailsHeader';
import { FactoringSummarySection } from './factoring-details/sections/FactoringSummarySection';
import { FactoringFinanceSection } from './factoring-details/sections/FactoringFinanceSection';
import { FactoringParticipantsSection } from './factoring-details/sections/FactoringParticipantsSection';
import { FactoringVerificationSection } from './factoring-details/sections/FactoringVerificationSection';
import { FactoringDetailsActions } from './factoring-details/FactoringDetailsActions';
import { useEffect, useState } from 'react';
import { FactoringDetailsEditActions } from './factoring-details/FactoringDetailsEditActions';
import {
    createEditForm,
    normalizeNumber,
} from '../model/factoring-form.helpers';
import { FactoringPartiesRequisitesSection } from './factoring-details/sections/FactoringPartiesRequisitesSection';
import { useFactorMap } from '../../map/model/useFactorMap';
import { generateRouteApi } from '../../leads/api/lead-route.api';
import {
    buildLeadRoutePayload,
    decodeRoutePolyline,
    getEncodedPolylineFromRoute,
    getRoutesFromGeneratedRoute,
} from '../../leads/lib/route-polyline.helpers';
import { LeadDetailsMap } from '../../leads/ui/lead-details/LeadDetailsMap';

export function FactoringDetailsModal({
    open,
    factoring,
    loading,
    error,
    actionLoading,
    actionError,
    onClose,
    onCancelFactoring,
    onFinishFactoring,
    onUpdateFactoring,
}) {
    const [isEditing, setIsEditing] = useState(false);
    const [editForm, setEditForm] = useState(createEditForm(factoring));
    const [editError, setEditError] = useState('');
    const map = useFactorMap();

    const [route, setRoute] = useState(null);
    const [routePoints, setRoutePoints] = useState([]);
    const [isRouteLoading, setIsRouteLoading] = useState(false);

    const leadForMap = factoring?.lead;

    const canUpdate =
        factoring && !['finished', 'cancelled'].includes(factoring.status);

    const canCancel =
        factoring && !['finished', 'cancelled'].includes(factoring.status);

    const canFinish = factoring?.status === 'await_paid';

    function handleStartEdit() {
        setEditForm(createEditForm(factoring));
        setEditError('');
        setIsEditing(true);
    }

    function handleCancelEdit() {
        setEditForm(createEditForm(factoring));
        setEditError('');
        setIsEditing(false);
    }

    function handleEditChange(event) {
        const { name, value } = event.target;

        setEditForm((prevForm) => ({
            ...prevForm,
            [name]: value,
        }));

        setEditError('');
    }

    async function handleSaveEdit() {
        const debSumm = normalizeNumber(editForm.debSumm);

        if (!Number.isFinite(debSumm) || debSumm <= 0) {
            setEditError('Введите дебиторскую сумму больше 0');
            return;
        }

        await onUpdateFactoring({
            deb_summ: debSumm,
            deb_currency: editForm.debCurrency || 'KZT',
            currency: editForm.currency || 'KZT',
        });

        setIsEditing(false);
    }

    useEffect(() => {
        let isMounted = true;

        async function loadFactoringRoute() {
            const lead = factoring?.lead;

            if (!open || !factoring || !lead) {
                setRoute(null);
                setRoutePoints([]);
                setIsRouteLoading(false);
                return;
            }

            try {
                setIsRouteLoading(true);

                const payload = buildLeadRoutePayload(lead);

                if (!payload) {
                    setRoute(null);
                    setRoutePoints([]);
                    return;
                }

                const generatedRoute = await generateRouteApi(payload);
                const routes = getRoutesFromGeneratedRoute(generatedRoute);
                const mainRoute = routes[0];
                const encodedPolyline = getEncodedPolylineFromRoute(mainRoute);
                const decodedPoints = decodeRoutePolyline(encodedPolyline);

                if (!isMounted) {
                    return;
                }

                setRoute(mainRoute || null);
                setRoutePoints(decodedPoints || []);
            } catch (routeError) {
                console.error('[factor factoring route error]', routeError);

                if (!isMounted) {
                    return;
                }

                setRoute(null);
                setRoutePoints([]);
            } finally {
                if (isMounted) {
                    setIsRouteLoading(false);
                }
            }
        }

        loadFactoringRoute();

        return () => {
            isMounted = false;
        };
    }, [open, factoring]);

    return (
        <Dialog
            open={open}
            onClose={actionLoading ? undefined : onClose}
            maxWidth='md'
            fullWidth
            slotProps={{
                paper: {
                    sx: {
                        borderRadius: 4,
                    },
                },
            }}
        >
            <FactoringDetailsHeader factoring={factoring} />

            <DialogContent sx={{ px: 3 }}>
                {loading && (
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
                )}

                {error && (
                    <Alert severity='error' sx={{ mb: 2 }}>
                        {error}
                    </Alert>
                )}

                {actionError && (
                    <Alert severity='error' sx={{ mb: 2 }}>
                        {actionError}
                    </Alert>
                )}

                {editError && (
                    <Alert severity='error' sx={{ mb: 2 }}>
                        {editError}
                    </Alert>
                )}

                {!loading && factoring && (
                    <>
                        {leadForMap && (
                            <Box sx={{ mb: 2 }}>
                                <LeadDetailsMap
                                    map={map}
                                    lead={leadForMap}
                                    route={route}
                                    routePoints={routePoints}
                                    geoPoints={[]}
                                    geoCurrentPoint={null}
                                    isRouteLoading={isRouteLoading}
                                />
                            </Box>
                        )}
                        <FactoringDetailsEditActions
                            isEditing={isEditing}
                            canUpdate={canUpdate}
                            actionLoading={actionLoading}
                            onStartEdit={handleStartEdit}
                            onCancelEdit={handleCancelEdit}
                        />

                        <Stack spacing={2}>
                            <FactoringSummarySection factoring={factoring} />

                            <FactoringFinanceSection
                                factoring={factoring}
                                isEditing={isEditing}
                                editForm={editForm}
                                onEditChange={handleEditChange}
                            />

                            <FactoringParticipantsSection
                                factoring={factoring}
                            />

                            <FactoringVerificationSection
                                factoring={factoring}
                            />

                            <FactoringPartiesRequisitesSection
                                factoring={factoring}
                            />
                        </Stack>
                    </>
                )}
            </DialogContent>

            <FactoringDetailsActions
                factoring={factoring}
                isEditing={isEditing}
                actionLoading={actionLoading}
                canCancel={canCancel}
                canFinish={canFinish}
                onSaveEdit={handleSaveEdit}
                onCancelFactoring={onCancelFactoring}
                onFinishFactoring={onFinishFactoring}
                onClose={onClose}
            />
        </Dialog>
    );
}
