import { BrowserRouter } from 'react-router-dom';
import { CssBaseline, ThemeProvider } from '@mui/material';

import { AppRouter } from './router/AppRouter';
import { theme } from './theme/theme';
import { EmailVerificationWatcher } from './widgets/verification/ui/EmailVerificationWatcher';
import { SystemNotificationsColumn } from './widgets/notifications/ui/SystemNotificationsColumn';

function App() {
    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <BrowserRouter>
                <AppRouter />
            </BrowserRouter>
            {/* <EmailVerificationWatcher /> */}
            <SystemNotificationsColumn />
        </ThemeProvider>
    );
}

export default App;
