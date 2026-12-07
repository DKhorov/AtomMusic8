"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import InputBase from "@mui/material/InputBase";
import LinearProgress from "@mui/material/LinearProgress";
import {
    SearchRoundedIcon,
    CloseRoundedIcon,
    PlayArrowRoundedIcon,
    AddRoundedIcon,
    GraphicEqRoundedIcon,
} from "./icons";
import TrackCover from "./TrackCover";
import { PixelHeartIcon } from "./PixelCover";
import QueueClearDialog from "./QueueClearDialog";
import { useMusic } from "../context/MusicContext";
import { useAuth } from "../context/AuthContext";
import { useSettings } from "../context/SettingsContext";
import { api } from "../lib/axios";
import { formatTrackRow } from "../lib/trackFormat";

const SF_ROUNDED = "var(--font-sf-rounded), 'SF Pro Rounded', ui-rounded, -apple-system, sans-serif";

function formatDuration(sec) {
    if (!sec || Number.isNaN(sec) || sec <= 0) return "";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, "0")}`;
}

export default function TrackSearchBar({ autoFocus = false, initialQuery = "" }) {
    const {
        tracks,
        setTracks,
        queue,
        playTrackNow,
        addToQueue,
        favoriteIds,
        toggleFavorite,
        currentTrack,
        isPlaying,
    } = useMusic();
    const { isAuthed, requestLogin } = useAuth();
    const settings = useSettings();

    const [query, setQuery] = useState(initialQuery);
    const [resultsOpen, setResultsOpen] = useState(Boolean(initialQuery));
    const [yandexTracks, setYandexTracks] = useState([]);
    const [loadingYandex, setLoadingYandex] = useState(false);
    const [yandexError, setYandexError] = useState("");
    const [pendingTrack, setPendingTrack] = useState(null);

    const abortRef = useRef(null);
    const containerRef = useRef(null);
    const inputRef = useRef(null);

    useEffect(() => {
        if (!resultsOpen) return;

        const handlePointerDown = (e) => {
            const root = containerRef.current;
            if (!root || !(e.target instanceof Node)) return;
            if (e.target.closest?.(".MuiDialog-root")) return;
            if (!root.contains(e.target)) {
                setResultsOpen(false);
                inputRef.current?.blur();
            }
        };

        const handleKeyDown = (e) => {
            if (e.key === "Escape") {
                setResultsOpen(false);
                inputRef.current?.blur();
            }
        };

        document.addEventListener("pointerdown", handlePointerDown);
        window.addEventListener("keydown", handleKeyDown);
        return () => {
            document.removeEventListener("pointerdown", handlePointerDown);
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [resultsOpen]);

    useEffect(() => {
        if (!isAuthed || tracks.length > 0) return;
        let alive = true;
        api.get("/music/list")
            .then((res) => {
                if (!alive) return;
                setTracks((res.data.tracks || []).map(formatTrackRow));
            })
            .catch(() => {});
        return () => {
            alive = false;
        };
    }, [isAuthed, tracks.length, setTracks]);

    const trimmed = query.trim();

    const atomglideMatches = useMemo(() => {
        if (!trimmed) return [];
        const words = trimmed.toLowerCase().split(/\s+/).filter(Boolean);
        if (words.length === 0) return [];
        return tracks
            .filter((t) => {
                const haystack = `${t.title || ""} ${t.author || ""} ${t.album || ""}`.toLowerCase();
                return words.every((w) => haystack.includes(w));
            })
            .slice(0, 12);
    }, [tracks, trimmed]);

    useEffect(() => {
        if (abortRef.current) {
            abortRef.current.abort();
            abortRef.current = null;
        }

        if (trimmed.length < 2) {
            setYandexTracks([]);
            setLoadingYandex(false);
            setYandexError("");
            return;
        }

        const controller = new AbortController();
        abortRef.current = controller;

        const timer = setTimeout(async () => {
            setLoadingYandex(true);
            setYandexError("");
            try {
                const res = await fetch(`/api/yandex/search?q=${encodeURIComponent(trimmed)}`, {
                    signal: controller.signal,
                });
                const data = await res.json();
                if (controller.signal.aborted) return;
                setYandexTracks(Array.isArray(data.tracks) ? data.tracks : []);
                if (data.error && !res.ok) {
                    setYandexError(data.error);
                }
            } catch (err) {
                if (err?.name !== "AbortError") {
                    setYandexTracks([]);
                    setYandexError("Яндекс Музыка временно недоступна");
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoadingYandex(false);
                }
            }
        }, 320);

        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [trimmed]);

    const handlePlay = (track) => {
        if (!isAuthed) {
            requestLogin();
            return;
        }
        if (settings.queue !== false && queue.length > 1) {
            setPendingTrack(track);
            return;
        }
        playTrackNow(track);
    };

    const handleHeart = (e, track) => {
        e.stopPropagation();
        if (!isAuthed) {
            requestLogin();
            return;
        }
        toggleFavorite(track);
    };

    const combinedCount = atomglideMatches.length + yandexTracks.length;

    return (
        <Box ref={containerRef} sx={{ px: { xs: 3.5, sm: 4 }, mb: { xs: 2.5, sm: 4 } }}>
            <Box
                sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1.25,
                    px: 1.75,
                    py: { xs: 0.9, sm: 1.1 },
                    borderRadius: "14px",
                    bgcolor: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    transition: "border-color 0.2s, background-color 0.2s",
                    "&:focus-within": {
                        borderColor: "rgba(255,255,255,0.35)",
                        bgcolor: "rgba(255,255,255,0.09)",
                    },
                }}
            >
                <SearchRoundedIcon sx={{ fontSize: 19, color: "rgba(255,255,255,0.55)" }} />
                <InputBase
                    className="sf-pro"
                    inputRef={inputRef}
                    value={query}
                    onFocus={() => setResultsOpen(true)}
                    onChange={(e) => {
                        setQuery(e.target.value);
                        setResultsOpen(true);
                    }}
                    onKeyDown={(e) => {
                        if (e.key === "Escape") {
                            e.preventDefault();
                            setResultsOpen(false);
                            inputRef.current?.blur();
                        }
                    }}
                    autoFocus={autoFocus}
                    placeholder="Поиск по медиатеке пользователей..."
                    inputProps={{ "aria-label": "Поиск по медиатеке пользователей", className: "sf-pro" }}
                    sx={{
                        flex: 1,
                        color: "#fff",
                        fontFamily: SF_ROUNDED,
                        fontSize: { xs: "14px", sm: "15px" },
                        "& input": {
                            fontFamily: SF_ROUNDED,
                        },
                        "& input::placeholder": {
                            fontFamily: SF_ROUNDED,
                            color: "rgba(255,255,255,0.45)",
                            opacity: 1,
                        },
                    }}
                />
                {query && (
                    <IconButton
                        size="small"
                        aria-label="Очистить поиск"
                        onClick={() => setQuery("")}
                        sx={{ color: "rgba(255,255,255,0.55)", p: 0.5 }}
                    >
                        <CloseRoundedIcon sx={{ fontSize: 17 }} />
                    </IconButton>
                )}
            </Box>

            <Typography sx={{ mt: 0.9, px: 0.5, color: "rgba(255,255,255,0.48)", fontSize: "11px", lineHeight: 1.4 }}>
                Медиатека пользователей — треки, загруженные участниками сообщества и найденные в открытом аудиоиндексе.
            </Typography>

            {resultsOpen && trimmed.length > 0 && (
                <Box
                    sx={{
                        mt: 1.5,
                        borderRadius: "16px",
                        bgcolor: "rgba(255,255,255,0.03)",
                        border: "1px solid rgba(255,255,255,0.08)",
                        overflow: "hidden",
                    }}
                >
                    {loadingYandex && (
                        <LinearProgress
                            sx={{
                                height: 2,
                                bgcolor: "rgba(255,255,255,0.06)",
                                "& .MuiLinearProgress-bar": { bgcolor: "#fff" },
                            }}
                        />
                    )}

                    <Box sx={{ p: { xs: 1, sm: 1.5 }, display: "flex", flexDirection: "column", gap: 0.5 }}>
                        {atomglideMatches.map((track) => {
                            const isCurrent = currentTrack?.id === track.id;
                            const isFav = favoriteIds.has(track.id);
                            return (
                                <Box
                                    key={`ag-${track.id}`}
                                    onClick={() => handlePlay(track)}
                                    sx={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 1.5,
                                        p: 1,
                                        borderRadius: "12px",
                                        cursor: "pointer",
                                        bgcolor: isCurrent ? "rgba(255,255,255,0.08)" : "transparent",
                                        "&:hover": { bgcolor: "rgba(255,255,255,0.06)" },
                                    }}
                                >
                                    <Box
                                        sx={{
                                            position: "relative",
                                            width: 44,
                                            height: 44,
                                            borderRadius: "8px",
                                            overflow: "hidden",
                                            flexShrink: 0,
                                            bgcolor: "#222",
                                        }}
                                    >
                                        <TrackCover src={track.cover} alt={track.title} sizes="44px" />
                                        {isCurrent && isPlaying && (
                                            <Box
                                                sx={{
                                                    position: "absolute",
                                                    inset: 0,
                                                    bgcolor: "rgba(0,0,0,0.55)",
                                                    display: "flex",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                }}
                                            >
                                                <GraphicEqRoundedIcon sx={{ fontSize: 18, color: "#fff" }} />
                                            </Box>
                                        )}
                                    </Box>

                                    <Box className="sf-pro" sx={{ flex: 1, minWidth: 0 }}>
                                        <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
                                            <Typography className="sf-pro" noWrap sx={{ color: "#fff", fontSize: "14.5px", fontWeight: 600, fontFamily: SF_ROUNDED }}>
                                                {track.title}
                                            </Typography>
                                            <Box
                                                sx={{
                                                    px: 0.75,
                                                    py: 0.15,
                                                    borderRadius: "6px",
                                                    bgcolor: "rgba(250, 204, 21, 0.14)",
                                                    color: "#fde047",
                                                    fontSize: "10px",
                                                    fontWeight: 700,
                                                    flexShrink: 0,
                                                }}
                                            >
                                                ⚡ Загружено юзерами
                                            </Box>
                                        </Box>
                                        <Typography className="sf-pro" noWrap sx={{ color: "#939393", fontSize: "12.5px", fontFamily: SF_ROUNDED }}>
                                            {track.author}
                                        </Typography>
                                    </Box>

                                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, flexShrink: 0 }}>
                                        <IconButton
                                            size="small"
                                            aria-label="В избранное"
                                            onClick={(e) => handleHeart(e, track)}
                                            sx={{ p: 0.75 }}
                                        >
                                            <PixelHeartIcon isFavorite={isFav} size={17} />
                                        </IconButton>
                                        {settings.queue !== false && (
                                            <IconButton
                                                size="small"
                                                aria-label="В очередь"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    addToQueue(track);
                                                }}
                                                sx={{ color: "rgba(255,255,255,0.6)", "&:hover": { color: "#fff" } }}
                                            >
                                                <AddRoundedIcon sx={{ fontSize: 18 }} />
                                            </IconButton>
                                        )}
                                    </Box>
                                </Box>
                            );
                        })}

                        {yandexTracks.map((track) => {
                            const isCurrent = currentTrack?.id === track.id;
                            return (
                                <Box
                                    key={track.id}
                                    onClick={() => handlePlay(track)}
                                    sx={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 1.5,
                                        p: 1,
                                        borderRadius: "12px",
                                        cursor: "pointer",
                                        bgcolor: isCurrent ? "rgba(255,255,255,0.08)" : "transparent",
                                        "&:hover": { bgcolor: "rgba(255,255,255,0.06)" },
                                    }}
                                >
                                    <Box
                                        sx={{
                                            position: "relative",
                                            width: 44,
                                            height: 44,
                                            borderRadius: "8px",
                                            overflow: "hidden",
                                            flexShrink: 0,
                                            bgcolor: "#222",
                                        }}
                                    >
                                        <TrackCover src={track.cover} alt={track.title} sizes="44px" />
                                        <Box
                                            sx={{
                                                position: "absolute",
                                                inset: 0,
                                                bgcolor: isCurrent ? "rgba(0,0,0,0.5)" : "transparent",
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                            }}
                                        >
                                            {isCurrent && isPlaying ? (
                                                <GraphicEqRoundedIcon sx={{ fontSize: 18, color: "#fff" }} />
                                            ) : null}
                                        </Box>
                                    </Box>

                                    <Box className="sf-pro" sx={{ flex: 1, minWidth: 0 }}>
                                        <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
                                            <Typography className="sf-pro" noWrap sx={{ color: "#fff", fontSize: "14.5px", fontWeight: 600, fontFamily: SF_ROUNDED }}>
                                                {track.title}
                                            </Typography>
                                            <Box
                                                sx={{
                                                    px: 0.75,
                                                    py: 0.15,
                                                    borderRadius: "6px",
                                                    bgcolor: "rgba(96, 165, 250, 0.14)",
                                                    color: "#93c5fd",
                                                    fontSize: "10px",
                                                    fontWeight: 700,
                                                    flexShrink: 0,
                                                }}
                                            >
                                                Внешний индекс
                                            </Box>
                                        </Box>
                                        <Typography className="sf-pro" noWrap sx={{ color: "#939393", fontSize: "12.5px", fontFamily: SF_ROUNDED }}>
                                            {track.author}
                                            {track.duration > 0 ? ` · ${formatDuration(track.duration)}` : ""}
                                        </Typography>
                                    </Box>

                                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, flexShrink: 0 }}>
                                        <IconButton
                                            size="small"
                                            aria-label="Слушать"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handlePlay(track);
                                            }}
                                            sx={{ color: "rgba(255,255,255,0.8)", "&:hover": { color: "#fff" } }}
                                        >
                                            <PlayArrowRoundedIcon sx={{ fontSize: 20 }} />
                                        </IconButton>
                                        {settings.queue !== false && (
                                            <IconButton
                                                size="small"
                                                aria-label="В очередь"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    addToQueue(track);
                                                }}
                                                sx={{ color: "rgba(255,255,255,0.6)", "&:hover": { color: "#fff" } }}
                                            >
                                                <AddRoundedIcon sx={{ fontSize: 18 }} />
                                            </IconButton>
                                        )}
                                    </Box>
                                </Box>
                            );
                        })}

                        {!loadingYandex && combinedCount === 0 && (
                            <Typography sx={{ color: "rgba(255,255,255,0.5)", fontSize: "13px", textAlign: "center", py: 2 }}>
                                {trimmed.length < 2
                                    ? "Введите минимум 2 символа для поиска"
                                    : "Ничего не найдено — попробуйте другой запрос"}
                            </Typography>
                        )}

                        {!loadingYandex && yandexError && (
                            <Typography sx={{ color: "rgba(255,150,150,0.8)", fontSize: "11px", textAlign: "center", py: 0.75 }}>
                                Внешний аудиоиндекс временно недоступен
                            </Typography>
                        )}

                        <Typography sx={{ color: "rgba(255,255,255,0.38)", fontSize: "10.5px", textAlign: "center", py: 0.75, px: 1.5, borderTop: "1px solid rgba(255,255,255,0.06)" }}>
                            Пользовательская медиатека (UGC). Правообладателям: atomglide@outlook.com
                        </Typography>
                    </Box>
                </Box>
            )}

            <QueueClearDialog
                track={pendingTrack}
                queueCount={queue.length}
                open={Boolean(pendingTrack)}
                onCancel={() => setPendingTrack(null)}
                onConfirm={() => {
                    if (pendingTrack) playTrackNow(pendingTrack);
                    setPendingTrack(null);
                }}
                onEnqueue={() => {
                    if (pendingTrack) addToQueue(pendingTrack);
                    setPendingTrack(null);
                }}
            />
        </Box>
    );
}
