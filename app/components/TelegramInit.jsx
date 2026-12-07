"use client";
import { useEffect } from 'react';

export default function TelegramInit() {
    useEffect(() => {
        const tg = typeof window !== 'undefined' ? window.Telegram?.WebApp : null;
        if (tg) {
            try {
                tg.ready?.();
                tg.expand?.();
                tg.setHeaderColor?.('#121212');
                tg.setBackgroundColor?.('#121212');
            } catch {}
        }

        // Блокируем pinch-to-zoom и double-tap zoom на мобильных устройствах (iOS Safari / WebView)
        const preventGesture = (e) => {
            e.preventDefault();
        };

        const preventMultiTouch = (e) => {
            if (e.touches && e.touches.length > 1) {
                e.preventDefault();
            }
        };

        document.addEventListener('gesturestart', preventGesture, { passive: false });
        document.addEventListener('gesturechange', preventGesture, { passive: false });
        document.addEventListener('gestureend', preventGesture, { passive: false });
        document.addEventListener('touchstart', preventMultiTouch, { passive: false });
        document.addEventListener('touchmove', preventMultiTouch, { passive: false });

        return () => {
            document.removeEventListener('gesturestart', preventGesture);
            document.removeEventListener('gesturechange', preventGesture);
            document.removeEventListener('gestureend', preventGesture);
            document.removeEventListener('touchstart', preventMultiTouch);
            document.removeEventListener('touchmove', preventMultiTouch);
        };
    }, []);

    return null;
}
