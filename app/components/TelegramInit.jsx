"use client";
import { useEffect } from 'react';

export default function TelegramInit() {
    useEffect(() => {
        const tg = typeof window !== 'undefined' ? window.Telegram?.WebApp : null;
        if (!tg) return;
        try {
            tg.ready?.();
            tg.expand?.();
            tg.setHeaderColor?.('#121212');
            tg.setBackgroundColor?.('#121212');
        } catch {}
    }, []);

    return null;
}
