import TelegramInit from './TelegramInit';
import LoadingScreen from './LoadingScreen';
import BenzinThemeProvider from './BenzinThemeProvider';
import MainShell from './MainShell';
import { MusicProvider } from '../context/MusicContext';
import { SettingsProvider } from '../context/SettingsContext';
import { AuthProvider } from '../context/AuthContext';

export default function MainLayout({ children }) {
    return (
        <BenzinThemeProvider>
            <SettingsProvider>
                <AuthProvider>
                    <MusicProvider>
                        <LoadingScreen />
                        <TelegramInit />
                        <MainShell>{children}</MainShell>
                    </MusicProvider>
                </AuthProvider>
            </SettingsProvider>
        </BenzinThemeProvider>
    );
}
