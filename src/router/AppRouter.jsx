import { Navigate, useRoutes } from 'react-router-dom';
import { AppLayout } from '../widgets/app-layout/AppLayout';
import { ProfilePage } from '../pages/profile/ProfilePage';
import { FactoringsPage } from '../pages/factorings/FactoringsPage';

export function AppRouter() {
    const routes = useRoutes([
        {
            path: '/',
            element: <AppLayout />,
            children: [
                {
                    index: true,
                    element: <Navigate to='/factor' replace />,
                },
                {
                    path: 'factor',
                    element: <FactoringsPage />,
                },
                {
                    path: 'factor/profile',
                    element: <ProfilePage />,
                },
            ],
        },
    ]);

    return routes;
}
