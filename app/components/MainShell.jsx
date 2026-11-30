"use client";
import Box from '@mui/material/Box';
import { useMusic } from '../context/MusicContext';
import Sidebar from './Sidebar';
import ApplePlayer from './ApplePlayer';
import TrackNotification from './TrackNotification';

export default function MainShell({ children }) {
    const { currentTrack } = useMusic();

    return (
        <Box
            sx={{
                display: "flex",
                height: "100dvh",
                width: "100vw",
                overflow: "hidden",
                p: { xs: 0, sm: 1.5 },
                pb: {
                    xs: currentTrack ? 'calc(68px + env(safe-area-inset-bottom, 0px))' : 0,
                    sm: 1.5,
                },
                gap: { xs: 0, sm: 1.5 },
                boxSizing: "border-box",
                bgcolor: "#121212",
            }}
        >
            <Sidebar />
            <Box
                sx={{
                    bgcolor: '#0a0a0a',
                    width: '100%',
                    height: '100%',
                    borderRadius: { xs: 0, sm: '12px' },
                    display: 'flex',
                    flexDirection: 'column',
                    overflow: 'hidden',
                }}
            >
                {children}
            </Box>

            <ApplePlayer />

            <TrackNotification />
        </Box>
    );
}
