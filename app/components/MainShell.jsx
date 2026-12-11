"use client";
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import Box from '@mui/material/Box';
import { useMusic } from '../context/MusicContext';
import { useSettings } from '../context/SettingsContext';
import { markClientHydrated } from '../lib/homeCache';
import Sidebar from './Sidebar';
import ApplePlayer from './ApplePlayer';
import TrackNotification from './TrackNotification';

const AUTH_ROUTES = new Set(['/login', '/register', '/regist', '/create-account']);
const PAGE_EASE = [0.22, 1, 0.36, 1];

export default function MainShell({ children }) {
    const pathname = usePathname();
    const { currentTrack, isPlayerOpen, toggleFullPlayer } = useMusic();
    const settings = useSettings();
    const isAuthRoute = AUTH_ROUTES.has(pathname);
    const animatePages = settings.reduceMotion !== true;

    useEffect(() => {
        markClientHydrated();
    }, []);

    // Block pinch-to-zoom and trackpad zoom across the entire site without ever interfering with single-finger taps
    useEffect(() => {
        if (typeof document === 'undefined' || typeof window === 'undefined') return undefined;

        const preventGesture = (e) => {
            e.preventDefault();
        };

        const preventMultiTouch = (e) => {
            if (e.touches && e.touches.length > 1) {
                e.preventDefault();
            }
        };

        const preventCtrlWheelZoom = (e) => {
            if (e.ctrlKey || e.metaKey) {
                e.preventDefault();
            }
        };

        document.addEventListener('gesturestart', preventGesture, { passive: false });
        document.addEventListener('gesturechange', preventGesture, { passive: false });
        document.addEventListener('gestureend', preventGesture, { passive: false });
        document.addEventListener('touchstart', preventMultiTouch, { passive: false });
        document.addEventListener('touchmove', preventMultiTouch, { passive: false });
        window.addEventListener('wheel', preventCtrlWheelZoom, { passive: false });

        return () => {
            document.removeEventListener('gesturestart', preventGesture);
            document.removeEventListener('gesturechange', preventGesture);
            document.removeEventListener('gestureend', preventGesture);
            document.removeEventListener('touchstart', preventMultiTouch);
            document.removeEventListener('touchmove', preventMultiTouch);
            window.removeEventListener('wheel', preventCtrlWheelZoom);
        };
    }, []);

    useEffect(() => {
        if (isAuthRoute && isPlayerOpen) {
            toggleFullPlayer(false);
        }
    }, [isAuthRoute, isPlayerOpen, toggleFullPlayer]);

    if (isAuthRoute) {
        return (
            <Box
                sx={{
                    display: "flex",
                    height: "100dvh",
                    width: "100vw",
                    overflow: "hidden",
                    boxSizing: "border-box",
                    bgcolor: "#0C0C0C",
                }}
            >
                <Box
                    sx={{
                        width: '100%',
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        overflow: 'hidden',
                    }}
                >
                    <motion.div
                        key={pathname}
                        initial={animatePages ? { opacity: 0.92, y: 4 } : false}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.12, ease: PAGE_EASE }}
                        style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}
                    >
                        {children}
                    </motion.div>
                </Box>
            </Box>
        );
    }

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
                    <motion.div
                        key={pathname}
                        initial={animatePages ? { opacity: 0.92, y: 4 } : false}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.12, ease: PAGE_EASE }}
                        style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}
                    >
                        {children}
                    </motion.div>
                </Box>

            <ApplePlayer />

            <TrackNotification />
        </Box>
    );
}
