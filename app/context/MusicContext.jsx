"use client";
import React, { createContext, useContext, useState, useRef, useEffect, useCallback } from 'react';
import { playClick } from '../lib/sounds';
import { api } from '../lib/axios';
import { formatTrackRow, DEFAULT_COVER } from '../lib/trackFormat';
import { saveStoredSettings } from '../lib/settings';
import { applyEqualizerPreset } from '../lib/equalizer';
import { useAuth } from './AuthContext';
import { useSettings } from './SettingsContext';

const MusicContext = createContext();
const HISTORY_KEY = 'atmusic:history';
const MAX_HISTORY = 30;

function readHistory() {
    if (typeof window === 'undefined') return [];
    try {
        const raw = window.localStorage.getItem(HISTORY_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed.filter((t) => t?.id && t?.streamUrl) : [];
    } catch {
        return [];
    }
}

function writeHistory(list) {
    if (typeof window === 'undefined') return;
    try {
        window.localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, MAX_HISTORY)));
    } catch {}
}

let sharedAudio = null;
function getSharedAudio() {
    if (typeof window === 'undefined') return null;
    if (!sharedAudio) {
        sharedAudio = new Audio();
        sharedAudio.preload = 'auto';
    }
    return sharedAudio;
}

export function MusicProvider({ children }) {
    const [tracks, setTracks] = useState([]);
    const [queue, setQueue] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(-1);
    const [currentTrack, setCurrentTrack] = useState(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isPlayerOpen, setIsPlayerOpen] = useState(false);

    const audioRef = useRef(null);
    const trackToastMutedRef = useRef(false);
    const pendingSeekRef = useRef(null);
    const currentTrackIdRef = useRef(null);
    const [trackToast, setTrackToast] = useState(null);
    const [favorites, setFavorites] = useState([]);
    const [favoriteIds, setFavoriteIds] = useState(new Set());
    const [recentlyPlayed, setRecentlyPlayed] = useState([]);
    const [sleepTimerEnd, setSleepTimerEnd] = useState(null);
    const [sleepTimerRemaining, setSleepTimerRemaining] = useState(0);

    const { isAuthed, requestLogin } = useAuth();
    const settings = useSettings();
    const settingsRef = useRef(settings);
    const loadedTrackIdRef = useRef(null);
    const lastErrorIdRef = useRef(null);
    const nextTrackRef = useRef(null);
    const prevTrackRef = useRef(null);
    const prevVolumeRef = useRef(1);
    const deepLinkHandledRef = useRef(false);

    const shuffle = Boolean(settings.shuffle);
    const repeatMode = settings.repeatMode || (settings.loop === false ? 'off' : 'all');
    const eqPreset = settings.eqPreset || 'flat';

    const toggleShuffle = useCallback(() => {
        const cur = settingsRef.current;
        saveStoredSettings({ ...cur, shuffle: !cur.shuffle });
    }, []);

    const cycleRepeatMode = useCallback(() => {
        const cur = settingsRef.current;
        const curMode = cur.repeatMode || (cur.loop === false ? 'off' : 'all');
        const nextMode = curMode === 'off' ? 'all' : curMode === 'all' ? 'one' : 'off';
        saveStoredSettings({ ...cur, repeatMode: nextMode, loop: nextMode !== 'off' });
    }, []);

    const setEqPreset = useCallback((presetId) => {
        const cur = settingsRef.current;
        saveStoredSettings({ ...cur, eqPreset: presetId || 'flat' });
    }, []);

    const setSleepTimer = useCallback((minutes) => {
        if (!minutes || minutes <= 0) {
            setSleepTimerEnd(null);
            setSleepTimerRemaining(0);
            return;
        }
        const end = Date.now() + minutes * 60 * 1000;
        setSleepTimerEnd(end);
        setSleepTimerRemaining(Math.ceil((end - Date.now()) / 1000));
    }, []);

    const clearHistory = useCallback(() => {
        setRecentlyPlayed([]);
        writeHistory([]);
    }, []);

    useEffect(() => {
        const list = readHistory();
        if (list.length > 0) {
            queueMicrotask(() => setRecentlyPlayed(list));
        }
    }, []);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;
        applyEqualizerPreset(audio, eqPreset);
    }, [eqPreset]);

    useEffect(() => {
        if (!sleepTimerEnd) return;
        const tick = () => {
            const left = Math.ceil((sleepTimerEnd - Date.now()) / 1000);
            if (left <= 0) {
                setSleepTimerEnd(null);
                setSleepTimerRemaining(0);
                const audio = audioRef.current;
                if (audio && !audio.paused) {
                    audio.pause();
                    setIsPlaying(false);
                }
                return;
            }
            setSleepTimerRemaining(left);
        };
        tick();
        const id = window.setInterval(tick, 1000);
        return () => window.clearInterval(id);
    }, [sleepTimerEnd]);

    useEffect(() => {
        settingsRef.current = settings;
    }, [settings]);

    const requireAuth = useCallback(() => {
        if (isAuthed) return true;
        requestLogin();
        return false;
    }, [isAuthed, requestLogin]);

    useEffect(() => {
        if (typeof window !== 'undefined') {
            audioRef.current = getSharedAudio();
        }
    }, []);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;
        const v = typeof settings.volume === 'number' ? settings.volume : 1;
        audio.volume = Math.min(1, Math.max(0, v));
    }, [settings.volume]);

    useEffect(() => {
        let raw = null;
        try { raw = window.localStorage.getItem('atmusic:lastPlayback'); } catch {}
        if (!raw) return;
        let parsed = null;
        try { parsed = JSON.parse(raw); } catch {}
        const saved = parsed?.track;
        if (!saved?.streamUrl) return;
        const t = Number(parsed.time);
        if (Number.isFinite(t) && t > 1) pendingSeekRef.current = { id: saved.id, time: t };
        const qTrack = { ...saved, qId: `${saved.id}-restore-${Date.now()}` };
        queueMicrotask(() => {
            setQueue([qTrack]);
            setCurrentIndex(0);
            setCurrentTrack(saved);
        });
    }, []);

    useEffect(() => {
        currentTrackIdRef.current = currentTrack?.id ?? null;
    }, [currentTrack]);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;
        const apply = () => {
            const pending = pendingSeekRef.current;
            if (!pending) return;
            pendingSeekRef.current = null;
            if (currentTrackIdRef.current !== pending.id) return;
            try {
                const d = audio.duration;
                audio.currentTime = Number.isFinite(d) && d > 0 ? Math.min(pending.time, Math.max(0, d - 0.5)) : pending.time;
            } catch {}
        };
        audio.addEventListener('loadedmetadata', apply);
        return () => audio.removeEventListener('loadedmetadata', apply);
    }, []);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio || !currentTrack) return;
        const save = () => {
            try {
                window.localStorage.setItem('atmusic:lastPlayback', JSON.stringify({
                    track: {
                        id: currentTrack.id,
                        title: currentTrack.title,
                        author: currentTrack.author,
                        album: currentTrack.album,
                        cover: currentTrack.cover,
                        streamUrl: currentTrack.streamUrl,
                    },
                    time: audio.currentTime || 0,
                    savedAt: Date.now(),
                }));
            } catch {}
        };
        let last = 0;
        const onTime = () => {
            const now = Date.now();
            if (now - last < 1000) return;
            last = now;
            save();
        };
        audio.addEventListener('timeupdate', onTime);
        audio.addEventListener('pause', save);
        return () => {
            audio.removeEventListener('timeupdate', onTime);
            audio.removeEventListener('pause', save);
        };
    }, [currentTrack]);

    const setTrackToastMuted = useCallback((muted) => {
        trackToastMutedRef.current = !!muted;
        if (muted) setTrackToast(null);
    }, []);

    const playTrackNow = useCallback((track) => {
        if (!track || !requireAuth()) return;
        const qTrack = { ...track, qId: `${track.id}-${Date.now()}` };
        setQueue([qTrack]);
        setCurrentIndex(0);
        setCurrentTrack(track);
        setIsPlaying(true);
    }, [requireAuth]);

    const addToQueue = useCallback((track) => {
        if (!track || !requireAuth()) return;
        const qTrack = { ...track, qId: `${track.id}-${Date.now()}` };
        setQueue((prev) => {
            const newQ = [...prev, qTrack];
            if (!currentTrack) {
                setCurrentIndex(0);
                setCurrentTrack(track);
            }
            return newQ;
        });
    }, [currentTrack, requireAuth]);

    const playFromQueue = useCallback((index) => {
        if (!requireAuth()) return;
        if (queue[index]) {
            setCurrentIndex(index);
            setCurrentTrack(queue[index]);
            setIsPlaying(true);
        }
    }, [queue, requireAuth]);

    const removeFromQueue = useCallback((index) => {
        setQueue((prev) => prev.filter((_, i) => i !== index));
        if (index === currentIndex) {
            nextTrackRef.current?.();
        } else if (index < currentIndex) {
            setCurrentIndex((prev) => prev - 1);
        }
    }, [currentIndex]);

    const handleReorderQueue = useCallback((newQueue) => {
        setQueue(newQueue);
        if (currentTrack) {
            const newIdx = newQueue.findIndex((t) => t.qId === currentTrack.qId);
            if (newIdx !== -1) setCurrentIndex(newIdx);
        }
    }, [currentTrack]);

    const togglePlay = useCallback(() => {
        const audio = audioRef.current;
        if (!audio || !currentTrack) return;
        if (isPlaying) {
            audio.pause();
            setIsPlaying(false);
            return;
        }
        if (!requireAuth()) return;
        playClick();
        setIsPlaying(true);
        audio.play().catch(() => setIsPlaying(false));
    }, [isPlaying, currentTrack, requireAuth]);

    useEffect(() => {
        if (isAuthed) return;
        const audio = audioRef.current;
        if (audio && !audio.paused) {
            audio.pause();
            setIsPlaying(false);
        }
    }, [isAuthed]);

    const seek = useCallback((time) => {
        if (audioRef.current) {
            audioRef.current.currentTime = time;
        }
    }, []);

    const toggleFullPlayer = useCallback((open) => {
        setIsPlayerOpen((prev) => (typeof open === 'boolean' ? open : !prev));
    }, []);

    const nextTrack = useCallback((fromEnded = false) => {
        if (!currentTrack) return;

        const curSettings = settingsRef.current;
        const mode = curSettings.repeatMode || (curSettings.loop === false ? 'off' : 'all');
        const isShuffle = Boolean(curSettings.shuffle);

        if (fromEnded && mode === 'one') {
            const audio = audioRef.current;
            if (audio) {
                audio.currentTime = 0;
                audio.play().catch(() => setIsPlaying(false));
            }
            return;
        }

        if (queue.length > 1) {
            if (isShuffle) {
                const candidates = queue
                    .map((_, i) => i)
                    .filter((i) => i !== currentIndex);
                const randIdx = candidates[Math.floor(Math.random() * candidates.length)];
                if (randIdx != null) {
                    setCurrentIndex(randIdx);
                    setCurrentTrack(queue[randIdx]);
                    return;
                }
            }
            if (currentIndex < queue.length - 1) {
                const nextIdx = currentIndex + 1;
                setCurrentIndex(nextIdx);
                setCurrentTrack(queue[nextIdx]);
                return;
            }
            if (mode === 'all') {
                setCurrentIndex(0);
                setCurrentTrack(queue[0]);
                return;
            }
            if (mode === 'off') {
                audioRef.current?.pause();
                setIsPlaying(false);
                return;
            }
        }

        if (tracks.length > 0) {
            if (isShuffle && tracks.length > 1) {
                const candidates = tracks.filter((t) => t.id !== currentTrack.id);
                const pick = candidates[Math.floor(Math.random() * candidates.length)];
                if (pick) {
                    setCurrentTrack(pick);
                    return;
                }
            }

            const globalIndex = tracks.findIndex((t) => t.id === currentTrack.id);
            if (globalIndex !== -1) {
                if (globalIndex < tracks.length - 1) {
                    setCurrentTrack(tracks[globalIndex + 1]);
                } else if (mode === 'all') {
                    setCurrentTrack(tracks[0]);
                } else {
                    audioRef.current?.pause();
                    setIsPlaying(false);
                }
                return;
            }
        }

        if (queue.length > 0 && mode === 'all') {
            setCurrentIndex(0);
            setCurrentTrack(queue[0]);
        } else {
            audioRef.current?.pause();
            setIsPlaying(false);
        }
    }, [currentTrack, currentIndex, queue, tracks]);

    const prevTrack = useCallback(() => {
        const audio = audioRef.current;
        if (audio && (audio.currentTime || 0) > 3) {
            audio.currentTime = 0;
            return;
        }

        if (currentIndex > 0) {
            const prevIdx = currentIndex - 1;
            setCurrentIndex(prevIdx);
            setCurrentTrack(queue[prevIdx]);
            return;
        }

        if (currentTrack && tracks.length > 0) {
            const globalIndex = tracks.findIndex((t) => t.id === currentTrack.id);
            if (globalIndex > 0) {
                setCurrentTrack(tracks[globalIndex - 1]);
            }
        }
    }, [currentIndex, queue, currentTrack, tracks]);

    useEffect(() => {
        nextTrackRef.current = nextTrack;
        prevTrackRef.current = prevTrack;
    }, [nextTrack, prevTrack]);

    useEffect(() => {
        if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
        const audio = audioRef.current;
        const ms = navigator.mediaSession;
        try {
            ms.setActionHandler('play', () => {
                if (!audio) return;
                audio.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
            });
            ms.setActionHandler('pause', () => {
                if (!audio) return;
                audio.pause();
                setIsPlaying(false);
            });
            ms.setActionHandler('previoustrack', () => { prevTrackRef.current?.(); });
            ms.setActionHandler('nexttrack', () => { nextTrackRef.current?.(); });
            ms.setActionHandler('seekbackward', (details) => {
                if (!audio) return;
                const delta = details?.seekOffset || 10;
                audio.currentTime = Math.max(0, (audio.currentTime || 0) - delta);
            });
            ms.setActionHandler('seekforward', (details) => {
                if (!audio) return;
                const delta = details?.seekOffset || 10;
                const pos = (audio.currentTime || 0) + delta;
                audio.currentTime = Number.isFinite(audio.duration) ? Math.min(audio.duration, pos) : pos;
            });
            ms.setActionHandler('seekto', (details) => {
                if (!audio || details?.seekTime == null) return;
                audio.currentTime = details.seekTime;
            });
        } catch {}
        return () => {
            ['play', 'pause', 'previoustrack', 'nexttrack', 'seekbackward', 'seekforward', 'seekto'].forEach((name) => {
                try { ms.setActionHandler(name, null); } catch {}
            });
        };
    }, []);

    useEffect(() => {
        if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
        if (typeof MediaMetadata === 'undefined' || !currentTrack) return;
        let cancelled = false;
        const fallbackUrl = `${window.location.origin}/question-cover.png`;
        const applyMetadata = (artSrc) => {
            if (cancelled) return;
            try {
                navigator.mediaSession.metadata = new MediaMetadata({
                    title: currentTrack.title || 'Без названия',
                    artist: currentTrack.author || 'Неизвестен',
                    album: currentTrack.album && currentTrack.album.toLowerCase() !== 'single' ? currentTrack.album : '',
                    artwork: [{ src: artSrc, sizes: '512x512', type: 'image/png' }],
                });
            } catch {}
        };

        const cover = currentTrack.cover || '';
        const isMissing = !cover || cover === DEFAULT_COVER;
        if (isMissing) {
            applyMetadata(fallbackUrl);
            return () => { cancelled = true; };
        }

        const artworkUrl = cover.startsWith('http')
            ? cover
            : `${window.location.origin}${cover.startsWith('/') ? '' : '/'}${cover}`;

        applyMetadata(artworkUrl);

        try {
            const probe = new window.Image();
            probe.onerror = () => applyMetadata(fallbackUrl);
            probe.src = artworkUrl;
        } catch {}

        return () => { cancelled = true; };
    }, [currentTrack]);

    useEffect(() => {
        if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
        try {
            navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';
        } catch {}
    }, [isPlaying]);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio || typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
        const ms = navigator.mediaSession;
        if (typeof ms.setPositionState !== 'function') return;
        let last = 0;
        const update = () => {
            const now = Date.now();
            if (now - last < 1000) return;
            last = now;
            const d = audio.duration;
            if (!Number.isFinite(d) || d <= 0) return;
            try {
                ms.setPositionState({
                    duration: d,
                    playbackRate: audio.playbackRate || 1,
                    position: Math.min(Math.max(0, audio.currentTime || 0), d),
                });
            } catch {}
        };
        update();
        audio.addEventListener('timeupdate', update);
        return () => audio.removeEventListener('timeupdate', update);
    }, []);

    const reloadFavorites = useCallback(async () => {
        if (!isAuthed) {
            setFavorites([]);
            setFavoriteIds(new Set());
            return [];
        }
        try {
            const res = await api.get('/music/favorites');
            const list = (res.data.tracks || []).map(formatTrackRow);
            setFavorites(list);
            setFavoriteIds(new Set(list.map((t) => t.id)));
            return list;
        } catch {
            return [];
        }
    }, [isAuthed]);

    useEffect(() => {
        let cancelled = false;
        if (!isAuthed) {
            queueMicrotask(() => {
                if (cancelled) return;
                setFavorites([]);
                setFavoriteIds(new Set());
            });
            return () => { cancelled = true; };
        }
        (async () => {
            try {
                const res = await api.get('/music/favorites');
                if (cancelled) return;
                const list = (res.data.tracks || []).map(formatTrackRow);
                setFavorites(list);
                setFavoriteIds(new Set(list.map((t) => t.id)));
            } catch {}
        })();
        return () => { cancelled = true; };
    }, [isAuthed]);

    const toggleFavorite = useCallback(async (track) => {
        const id = track?.id;
        if (!id) return { ok: false, favorite: false };
        if (!requireAuth()) return { ok: false, favorite: false };
        const wasFav = favoriteIds.has(id);

        setFavoriteIds((prev) => {
            const next = new Set(prev);
            if (wasFav) next.delete(id); else next.add(id);
            return next;
        });
        setFavorites((prev) => (wasFav
            ? prev.filter((t) => t.id !== id)
            : [{ ...track }, ...prev]));

        try {
            if (wasFav) {
                await api.delete(`/music/favorites/${id}`);
            } else {
                await api.post(`/music/favorites/${id}`);
            }
            return { ok: true, favorite: !wasFav };
        } catch (err) {

            setFavoriteIds((prev) => {
                const next = new Set(prev);
                if (wasFav) next.add(id); else next.delete(id);
                return next;
            });
            setFavorites((prev) => (wasFav ? [{ ...track }, ...prev] : prev.filter((t) => t.id !== id)));
            console.error('Ошибка избранного:', err?.message || err);
            return { ok: false, favorite: wasFav };
        }
    }, [favoriteIds, requireAuth]);

    const clearFavorites = useCallback(async () => {
        if (!isAuthed) return;
        const ids = favorites.map((t) => t.id);
        if (ids.length === 0) return;
        setFavorites([]);
        setFavoriteIds(new Set());
        for (const id of ids) {
            try {
                await api.delete(`/music/favorites/${id}`);
            } catch {}
        }
        await reloadFavorites();
    }, [isAuthed, favorites, reloadFavorites]);

    const playFavorites = useCallback((list = null, startIndex = 0) => {
        const src = Array.isArray(list) && list.length ? list : favorites;
        if (!src.length) return;
        if (!requireAuth()) return;
        const base = Date.now();
        const qTracks = src.map((t, i) => ({ ...t, qId: `${t.id}-${base}-${i}` }));
        const idx = Math.min(Math.max(startIndex || 0, 0), qTracks.length - 1);
        setQueue(qTracks);
        setCurrentIndex(idx);
        setCurrentTrack(qTracks[idx]);
        setIsPlaying(true);
    }, [favorites, requireAuth]);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio || !currentTrack) return;

        if (loadedTrackIdRef.current !== currentTrack.id || !audio.src) {
            loadedTrackIdRef.current = currentTrack.id;
            audio.src = currentTrack.streamUrl;
        }
        if (isPlaying && audio.paused) {
            audio.play().catch(() => setIsPlaying(false));
        }
    }, [currentTrack, isPlaying]);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;

        const handleError = () => {
            const id = currentTrackIdRef.current;
            if (!id) return;
            if (settingsRef.current.autoNext === false || lastErrorIdRef.current === id) {
                setIsPlaying(false);
                return;
            }
            lastErrorIdRef.current = id;
            nextTrackRef.current?.();
        };

        audio.addEventListener('error', handleError);
        return () => audio.removeEventListener('error', handleError);
    }, []);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;

        const handlePlaying = () => {
            if (!currentTrack) return;
            setRecentlyPlayed((prev) => {
                const compact = {
                    id: currentTrack.id,
                    title: currentTrack.title,
                    author: currentTrack.author,
                    album: currentTrack.album,
                    cover: currentTrack.cover,
                    streamUrl: currentTrack.streamUrl,
                    duration: currentTrack.duration,
                };
                const next = [compact, ...prev.filter((t) => t.id !== currentTrack.id)].slice(0, MAX_HISTORY);
                writeHistory(next);
                return next;
            });
            if (trackToastMutedRef.current) return;
            setTrackToast({ track: currentTrack, key: Date.now() });
        };

        audio.addEventListener('playing', handlePlaying);
        return () => audio.removeEventListener('playing', handlePlaying);
    }, [currentTrack]);

    useEffect(() => {
        if (deepLinkHandledRef.current || !isAuthed || tracks.length === 0) return;
        if (typeof window === 'undefined') return;
        const params = new URLSearchParams(window.location.search);
        const trackIdParam = params.get('track');
        if (!trackIdParam) return;
        const found = tracks.find((t) => String(t.id) === String(trackIdParam));
        if (found) {
            deepLinkHandledRef.current = true;
            queueMicrotask(() => {
                playTrackNow(found);
            });
        }
    }, [tracks, isAuthed, playTrackNow]);

    useEffect(() => {
        if (typeof window === 'undefined') return;
        const onKeyDown = (e) => {
            if (e.metaKey || e.ctrlKey || e.altKey) return;
            const el = document.activeElement;
            if (
                el &&
                (el.tagName === 'INPUT' ||
                    el.tagName === 'TEXTAREA' ||
                    el.tagName === 'SELECT' ||
                    el.isContentEditable)
            ) {
                return;
            }
            const path = window.location.pathname;
            if (path === '/login' || path === '/register' || path === '/regist' || path === '/create-account') {
                return;
            }
            const isFeed = path === '/feed';
            const isCards = path === '/cards';
            const audio = audioRef.current;

            if (e.code === 'Space') {
                if (isFeed || isCards || !currentTrack) return;
                e.preventDefault();
                togglePlay();
                return;
            }
            if (e.code === 'ArrowRight') {
                if (!audio || !currentTrack) return;
                e.preventDefault();
                const d = audio.duration;
                const pos = (audio.currentTime || 0) + 10;
                audio.currentTime = Number.isFinite(d) ? Math.min(d, pos) : pos;
                return;
            }
            if (e.code === 'ArrowLeft') {
                if (!audio || !currentTrack) return;
                e.preventDefault();
                audio.currentTime = Math.max(0, (audio.currentTime || 0) - 10);
                return;
            }
            if (e.code === 'ArrowUp' && !isFeed && !isCards) {
                e.preventDefault();
                const cur = settingsRef.current;
                const v = Math.min(1, Math.round(((typeof cur.volume === 'number' ? cur.volume : 1) + 0.1) * 100) / 100);
                saveStoredSettings({ ...cur, volume: v });
                return;
            }
            if (e.code === 'ArrowDown' && !isFeed && !isCards) {
                e.preventDefault();
                const cur = settingsRef.current;
                const v = Math.max(0, Math.round(((typeof cur.volume === 'number' ? cur.volume : 1) - 0.1) * 100) / 100);
                saveStoredSettings({ ...cur, volume: v });
                return;
            }
            if (e.code === 'KeyM') {
                e.preventDefault();
                const cur = settingsRef.current;
                const curVol = typeof cur.volume === 'number' ? cur.volume : 1;
                if (curVol > 0) {
                    prevVolumeRef.current = curVol;
                    saveStoredSettings({ ...cur, volume: 0 });
                } else {
                    saveStoredSettings({ ...cur, volume: prevVolumeRef.current || 0.8 });
                }
                return;
            }
            if (e.code === 'KeyL' && currentTrack) {
                e.preventDefault();
                toggleFavorite(currentTrack);
                return;
            }
            if (e.code === 'KeyF' && currentTrack) {
                e.preventDefault();
                toggleFullPlayer();
            }
        };

        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [currentTrack, togglePlay, toggleFavorite, toggleFullPlayer]);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;

        const handleEnded = () => {
            if (settingsRef.current.autoNext === false) {
                setIsPlaying(false);
                return;
            }
            nextTrack(true);
        };

        audio.addEventListener('ended', handleEnded);
        return () => {
            audio.removeEventListener('ended', handleEnded);
        };
    }, [nextTrack]);

    return (
        <MusicContext.Provider
            value={{
                tracks,
                setTracks,
                queue,
                currentIndex,
                currentTrack,
                isPlaying,
                isPlayerOpen,
                audioRef,
                trackToast,
                setTrackToastMuted,
                favorites,
                favoriteIds,
                reloadFavorites,
                clearFavorites,
                toggleFavorite,
                playFavorites,
                recentlyPlayed,
                clearHistory,
                shuffle,
                toggleShuffle,
                repeatMode,
                cycleRepeatMode,
                eqPreset,
                setEqPreset,
                sleepTimerEnd,
                sleepTimerRemaining,
                setSleepTimer,
                playTrackNow,
                addToQueue,
                playFromQueue,
                removeFromQueue,
                handleReorderQueue,
                togglePlay,
                seek,
                nextTrack,
                prevTrack,
                toggleFullPlayer,
            }}
        >
            {children}
        </MusicContext.Provider>
    );
}

export function useMusic() {
    return useContext(MusicContext);
}
