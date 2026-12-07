"use client";

const TRACKS_KEY = "atmusic:cache:tracks:v1";
const PLAYLISTS_KEY = "atmusic:cache:playlists:v1";

let memTracks = null;
let memPlaylists = null;
let tracksFetchedAt = 0;
let playlistsFetchedAt = 0;

const brokenCovers = new Set();
const preloadedCovers = new Set();
let hydrated = false;

export function markClientHydrated() {
    hydrated = true;
}

export function isClientHydrated() {
    return hydrated;
}

export function getCachedTracks() {
    if (memTracks) return memTracks;
    if (typeof window === "undefined") return [];
    try {
        const raw = window.sessionStorage.getItem(TRACKS_KEY);
        const parsed = raw ? JSON.parse(raw) : null;
        if (Array.isArray(parsed) && parsed.length > 0) {
            memTracks = parsed;
            return memTracks;
        }
    } catch {}
    return [];
}

export function setCachedTracks(list) {
    if (!Array.isArray(list)) return;
    memTracks = list;
    tracksFetchedAt = Date.now();
    if (typeof window !== "undefined") {
        try {
            window.sessionStorage.setItem(TRACKS_KEY, JSON.stringify(list));
        } catch {}
    }
    preloadCovers(list.slice(0, 24).map((t) => t?.cover));
}

export function shouldRefreshTracks(maxAgeMs = 60_000) {
    return !memTracks || Date.now() - tracksFetchedAt > maxAgeMs;
}

export function getCachedPlaylists() {
    if (memPlaylists) return memPlaylists;
    if (typeof window === "undefined") return null;
    try {
        const raw = window.sessionStorage.getItem(PLAYLISTS_KEY);
        const parsed = raw ? JSON.parse(raw) : null;
        if (Array.isArray(parsed)) {
            memPlaylists = parsed;
            return memPlaylists;
        }
    } catch {}
    return null;
}

export function setCachedPlaylists(list) {
    if (!Array.isArray(list)) return;
    memPlaylists = list;
    playlistsFetchedAt = Date.now();
    if (typeof window !== "undefined") {
        try {
            window.sessionStorage.setItem(PLAYLISTS_KEY, JSON.stringify(list));
        } catch {}
    }
    preloadCovers(list.slice(0, 12).map((p) => p?.cover));
}

export function shouldRefreshPlaylists(maxAgeMs = 60_000) {
    return !memPlaylists || Date.now() - playlistsFetchedAt > maxAgeMs;
}

export function isCoverBroken(url) {
    return Boolean(url && brokenCovers.has(url));
}

export function markCoverBroken(url) {
    if (url) brokenCovers.add(url);
}

export function preloadCovers(urls) {
    if (typeof window === "undefined" || !Array.isArray(urls)) return;
    for (const url of urls) {
        if (!url || typeof url !== "string" || preloadedCovers.has(url) || brokenCovers.has(url)) continue;
        preloadedCovers.add(url);
        const img = new window.Image();
        img.decoding = "async";
        img.onerror = () => {
            brokenCovers.add(url);
        };
        img.src = url;
    }
}
