"use client";

import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Slider from "@mui/material/Slider";
import IconButton from "@mui/material/IconButton";
import Slide from "@mui/material/Slide";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Snackbar from "@mui/material/Snackbar";
import { PlayArrowIcon, PauseIcon, SkipPreviousIcon, SkipNextIcon, SubtitlesIcon, SubtitlesOutlinedIcon, KeyboardArrowDownIcon, FavoriteIcon, FavoriteBorderIcon, Replay10Icon, Forward10Icon, ShuffleRoundedIcon, RepeatRoundedIcon, RepeatOneRoundedIcon, TimerRoundedIcon, EqSlidersRoundedIcon, ShareRoundedIcon, QuestionRoundedIcon, ImageRoundedIcon } from './icons';
import { useMusic } from "../context/MusicContext";
import { useSettings } from "../context/SettingsContext";
import { EQ_PRESETS } from "../lib/equalizer";
import { shareContent, buildTrackShareUrl } from "../lib/share";

import { loadLyrics } from "../lib/lyricsLoader";
import { getLyricsForTitle } from "../lib/lyricsRegistry";

import { DEFAULT_COVER } from "../lib/trackFormat";
const FONT = "var(--font-sf-rounded)";

const formatTime = (sec) => {
    if (!sec || isNaN(sec) || sec < 0) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s.toString().padStart(2, "0")}`;
};

const LINE_LEAD = 0.15;

function buildLine(line, nextTime) {
    const time = line.time ?? 0;
    const lineEnd = typeof nextTime === "number" ? nextTime : time + 5;
    const text = String(line.text ?? "").trim();

    if (line.lineOnly) {
        return { time, text, words: [], lineOnly: true };
    }

    if (Array.isArray(line.words) && line.words.length > 0) {
        const words = line.words.map((w, k) => {
            const start = typeof w.start === "number" ? w.start : time;
            const nextStart = line.words[k + 1]?.start;
            const end = typeof nextStart === "number" ? nextStart : Math.min(lineEnd, start + 3);
            return { word: String(w.word ?? w.text ?? ""), start, end: Math.max(end, start + 0.05) };
        });
        return { time, text: line.text ?? words.map((w) => w.word).join(" "), words, lineOnly: false };
    }

    const tokens = text.split(/\s+/).filter(Boolean);
    if (tokens.length === 0) return { time, text: "", words: [], lineOnly: false };

    const weights = tokens.map((t) => t.length + 1);
    const totalWeight = weights.reduce((a, b) => a + b, 0);
    const available = Math.max(lineEnd - time - 0.2, 0.5);
    const span = Math.min(available, Math.max(1.2, totalWeight * 0.07));

    let acc = time;
    const words = tokens.map((t, k) => {
        const dur = (weights[k] / totalWeight) * span;
        const w = { word: t, start: acc, end: acc + dur };
        acc += dur;
        return w;
    });
    return { time, text, words, lineOnly: false };
}

export const LyricsView = ({ lyrics, currentTime = 0, onSeek, audioRef, isMobileView = false, compact = false }) => {
    const scrollRef = useRef(null);
    const lineRefs = useRef([]);
    const wordEls = useRef({});
    const animRef = useRef(0);
    const activeRef = useRef(-1);
    const timeRef = useRef(0);
    const userTimer = useRef(null);
    const freeScrollRef = useRef(false);

    const [activeIndex, setActiveIndex] = useState(0);
    const [freeScroll, setFreeScroll] = useState(false);
    const [boxH, setBoxH] = useState(500);

    timeRef.current = currentTime;

    const isTimed = useMemo(
        () => Array.isArray(lyrics) && lyrics.length > 0 && typeof lyrics[0] === "object" && "time" in lyrics[0],
        [lyrics]
    );

    const lineData = useMemo(() => {
        if (!isTimed) return [];
        return lyrics.map((l, i) => buildLine(l, lyrics[i + 1]?.time));
    }, [lyrics, isTimed]);

    useEffect(() => {
        const el = scrollRef.current;
        if (!el || typeof ResizeObserver === "undefined") return;
        const ro = new ResizeObserver(() => setBoxH(el.clientHeight || 500));
        ro.observe(el);
        setBoxH(el.clientHeight || 500);
        return () => ro.disconnect();
    }, [isTimed, lyrics]);

    const anchor = boxH * (isMobileView ? 0.3 : 0.36);

    const animateScrollTo = useCallback((top, duration = 420) => {
        const c = scrollRef.current;
        if (!c) return;
        cancelAnimationFrame(animRef.current);
        const start = c.scrollTop;
        const delta = top - start;
        if (Math.abs(delta) < 1) return;
        const t0 = performance.now();
        const step = (now) => {
            const k = Math.min(1, (now - t0) / duration);
            const eased = 1 - Math.pow(1 - k, 3);
            c.scrollTop = start + delta * eased;
            if (k < 1) animRef.current = requestAnimationFrame(step);
        };
        animRef.current = requestAnimationFrame(step);
    }, []);

    const scrollToActive = useCallback(
        (idx, duration) => {
            const el = lineRefs.current[idx];
            if (!el) return;
            animateScrollTo(Math.max(0, el.offsetTop - anchor), duration);
        },
        [anchor, animateScrollTo]
    );

    useEffect(() => {
        activeRef.current = -1;
        setActiveIndex(0);
        lineRefs.current = [];
        wordEls.current = {};
        if (scrollRef.current) scrollRef.current.scrollTop = 0;
    }, [lyrics]);

    useEffect(() => {
        if (!isTimed || lineData.length === 0) return;
        let raf;
        const tick = () => {
            const t = audioRef?.current ? audioRef.current.currentTime || 0 : timeRef.current;
            const probe = t + LINE_LEAD;

            let lo = 0, hi = lineData.length - 1, idx = 0;
            while (lo <= hi) {
                const mid = (lo + hi) >> 1;
                if (lineData[mid].time <= probe) { idx = mid; lo = mid + 1; }
                else hi = mid - 1;
            }
            if (idx !== activeRef.current) {
                const prevEls = wordEls.current[activeRef.current];
                const prevWords = lineData[activeRef.current]?.words;
                if (prevEls && prevWords) {
                    for (let k = 0; k < prevWords.length; k++) {
                        const el = prevEls[k];
                        if (el) { el.style.color = "#ffffff"; el.__sung = true; }
                    }
                }
                activeRef.current = idx;

                const newEls = wordEls.current[idx];
                const newWords = lineData[idx]?.words;
                if (newEls && newWords && !lineData[idx]?.lineOnly) {
                    for (let k = 0; k < newWords.length; k++) {
                        const el = newEls[k];
                        if (!el) continue;
                        const sung = t >= newWords[k].start;
                        el.__sung = sung;
                        el.style.transition = "none";
                        el.style.color = sung ? "#ffffff" : "rgba(255,255,255,0.35)";
                        el.style.textShadow = sung ? "0 0 14px rgba(255,255,255,0.4)" : "none";
                    }
                    requestAnimationFrame(() => {
                        if (!wordEls.current[idx]) return;
                        for (let k = 0; k < newWords.length; k++) {
                            const el = wordEls.current[idx][k];
                            if (el) el.style.transition = "";
                        }
                    });
                }

                setActiveIndex(idx);
            }

            const els = wordEls.current[idx];
            const words = lineData[idx]?.words;
            if (els && words && !lineData[idx]?.lineOnly) {
                for (let k = 0; k < words.length; k++) {
                    const el = els[k];
                    if (!el) continue;
                    const sung = t >= words[k].start;
                    if (el.__sung === sung) continue;
                    el.__sung = sung;
                    el.style.color = sung ? "#ffffff" : "rgba(255,255,255,0.35)";
                    el.style.textShadow = sung ? "0 0 14px rgba(255,255,255,0.4)" : "none";
                }
            }
            raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [isTimed, lineData, audioRef]);

    useEffect(() => {
        if (!isTimed || freeScrollRef.current) return;
        scrollToActive(activeIndex, 420);
    }, [activeIndex, isTimed, scrollToActive, boxH]);

    const handleUserScroll = () => {
        cancelAnimationFrame(animRef.current);
        freeScrollRef.current = true;
        setFreeScroll(true);
        clearTimeout(userTimer.current);
        userTimer.current = setTimeout(() => {
            freeScrollRef.current = false;
            setFreeScroll(false);
            scrollToActive(activeRef.current < 0 ? 0 : activeRef.current, 260);
        }, 3000);
    };
    useEffect(() => () => { clearTimeout(userTimer.current); cancelAnimationFrame(animRef.current); }, []);

    if (!lyrics || lyrics.length === 0) {
        return (
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", opacity: 0.5 }}>
                <Typography sx={{ fontSize: "16px", fontWeight: 600, fontFamily: FONT }}>Текст песни недоступен</Typography>
            </Box>
        );
    }

    const fontSize = compact ? "1.15rem" : isMobileView ? "1.7rem" : "clamp(1.9rem, 3vw, 2.9rem)";
    const align = isMobileView ? "center" : "left";

    if (!isTimed) {
        return (
            <Box
                className="sf-pro"
                sx={{
                    width: "100%",
                    height: "100%",
                    overflowY: "auto",
                    px: isMobileView ? 2 : 3,
                    py: compact ? 1.5 : 4,
                    fontFamily: FONT,
                    textAlign: align,
                    "&::-webkit-scrollbar": { display: "none" },
                    WebkitMaskImage: "linear-gradient(to bottom, transparent 0, #000 6%, #000 94%, transparent 100%)",
                    maskImage: "linear-gradient(to bottom, transparent 0, #000 6%, #000 94%, transparent 100%)",
                }}
            >
                {lyrics.map((line, idx) => (
                    <Typography
                        key={idx}
                        sx={{ fontSize: compact ? "0.95rem" : isMobileView ? "1.25rem" : "1.6rem", fontWeight: 700, lineHeight: 1.35, color: "rgba(255,255,255,0.85)", mb: compact ? 0.8 : 2.2, fontFamily: FONT }}
                    >
                        {typeof line === "string" ? line : line.text}
                    </Typography>
                ))}
            </Box>
        );
    }

    return (
        <Box
            ref={scrollRef}
            onWheel={handleUserScroll}
            onTouchMove={handleUserScroll}
            sx={{
                position: "relative",
                width: "100%",
                height: "100%",
                overflowY: "auto",
                overflowX: "hidden",
                fontFamily: FONT,
                "&::-webkit-scrollbar": { display: "none" },
                scrollbarWidth: "none",
                WebkitMaskImage: "linear-gradient(to bottom, transparent 0, #000 9%, #000 82%, transparent 100%)",
                maskImage: "linear-gradient(to bottom, transparent 0, #000 9%, #000 82%, transparent 100%)",
            }}
        >
            <Box sx={{ height: anchor }} />

            {lineData.map((line, i) => {
                const dist = Math.abs(i - activeIndex);
                const isActive = i === activeIndex;
                const blur = freeScroll || isActive ? 0 : Math.min(1 + dist * 0.9, 5);
                const opacity = isActive ? 1 : freeScroll ? 0.55 : Math.max(0.5 - (dist - 1) * 0.08, 0.2);

                return (
                    <Box
                        key={`${line.time}-${i}`}
                        ref={(el) => { lineRefs.current[i] = el; }}
                        onClick={() => onSeek && onSeek(line.time)}
                        sx={{
                            boxSizing: "border-box",
                            width: "100%",
                            px: isMobileView ? 1.5 : 2,
                            py: compact ? "4px" : "10px",
                            my: compact ? "1px" : "2px",
                            borderRadius: "14px",
                            cursor: "pointer",
                            textAlign: align,
                            transformOrigin: isMobileView ? "center center" : "left center",
                            transform: isActive ? "scale(1)" : "scale(0.93)",
                            opacity,
                            filter: blur ? `blur(${blur}px)` : "none",
                            transition: "background-color 0.28s ease, opacity 0.42s ease, transform 0.42s cubic-bezier(0.22, 1, 0.36, 1), filter 0.42s ease",
                            "&:hover": { bgcolor: "rgba(255,255,255,0.08)", filter: "none", opacity: isActive ? 1 : 0.8 },
                        }}
                    >
                        {line.lineOnly ? (
                            <Typography
                                sx={{
                                    fontSize,
                                    fontWeight: 800,
                                    lineHeight: 1.22,
                                    letterSpacing: "-0.02em",
                                    color: line.text ? "#ffffff" : "rgba(255,255,255,0.5)",
                                }}
                            >
                                {line.text || "♪"}
                            </Typography>
                        ) : (
                            <Box
                                sx={{
                                    display: "flex",
                                    flexWrap: "wrap",
                                    justifyContent: isMobileView ? "center" : "flex-start",
                                    fontSize,
                                    fontWeight: 800,
                                    lineHeight: 1.22,
                                    letterSpacing: "-0.02em",
                                }}
                            >
                                {line.words.length === 0 ? (
                                    <Box component="span" sx={{ color: "rgba(255,255,255,0.5)" }}>♪</Box>
                                ) : (
                                    line.words.map((w, k) => (
                                        <Box
                                            key={k}
                                            component="span"
                                            ref={(el) => {
                                                if (!wordEls.current[i]) wordEls.current[i] = [];
                                                wordEls.current[i][k] = el;
                                            }}
                                            sx={{
                                                display: "inline-block",
                                                whiteSpace: "pre",
                                                mr: "0.27em",
                                                color: isActive
                                                    ? (currentTime >= w.start ? "#ffffff" : "rgba(255,255,255,0.35)")
                                                    : "#ffffff",
                                                transition: "color 0.18s ease, text-shadow 0.18s ease",
                                            }}
                                        >
                                            {w.word}
                                        </Box>
                                    ))
                                )}
                            </Box>
                        )}
                    </Box>
                );
            })}

            <Box sx={{ height: boxH * 0.7 }} />
        </Box>
    );
};

export default function ApplePlayer() {
    const {
        currentTrack: track,
        isPlaying,
        togglePlay: onTogglePlay,
        nextTrack: onNext,
        prevTrack: onPrev,
        audioRef,
        seek: onSeek,
        isPlayerOpen: isOpen,
        toggleFullPlayer,
        favoriteIds,
        toggleFavorite,
        shuffle,
        toggleShuffle,
        repeatMode,
        cycleRepeatMode,
        eqPreset,
        setEqPreset,
        sleepTimerRemaining,
        setSleepTimer,
    } = useMusic();
    const router = useRouter();
    const settings = useSettings();

    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [dragValue, setDragValue] = useState(null);
    const [lyricsOverride, setLyricsOverride] = useState(null);
    const [isMobile, setIsMobile] = useState(false);
    const [sleepMenuAnchor, setSleepMenuAnchor] = useState(null);
    const [eqMenuAnchor, setEqMenuAnchor] = useState(null);
    const [shareSnack, setShareSnack] = useState("");
    const [brokenCoverUrl, setBrokenCoverUrl] = useState(null);

    const handleShareTrack = useCallback(async () => {
        if (!track) return;
        const url = buildTrackShareUrl(track);
        const res = await shareContent({
            title: `${track.title} — ${track.author}`,
            text: `Послушай «${track.title}» (${track.author}) в AtomGlide Music`,
            url,
        });
        if (res.ok && res.method === "clipboard") {
            setShareSnack("Ссылка на трек скопирована");
        }
    }, [track]);

    const formatTimerShort = (sec) => {
        if (!sec || sec <= 0) return "";
        const m = Math.ceil(sec / 60);
        return `${m}м`;
    };

    useEffect(() => {
        if (!isOpen) return;
        let frameId;
        let last = -1;
        let lastDur = -1;
        const update = () => {
            const a = audioRef?.current;
            if (a) {
                const t = a.currentTime || 0;
                if (Math.abs(t - last) >= 0.2) {
                    last = t;
                    setCurrentTime(t);
                }
                const d = a.duration || 0;
                if (d !== lastDur) {
                    lastDur = d;
                    setDuration(d);
                }
            }
            frameId = requestAnimationFrame(update);
        };
        frameId = requestAnimationFrame(update);
        return () => cancelAnimationFrame(frameId);
    }, [audioRef, isOpen]);

    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth <= 768);
        checkMobile();
        window.addEventListener("resize", checkMobile);
        return () => window.removeEventListener("resize", checkMobile);
    }, []);

    const [swipeY, setSwipeY] = useState(0);
    const swipeYRef = useRef(0);
    const touchStartY = useRef(0);
    const swipingRef = useRef(false);

    const handleTouchStart = useCallback((e) => {
        const target = e.target;
        if (target?.closest?.(".MuiSlider-root") || target?.closest?.(".mobile-lyrics-zone")) return;
        touchStartY.current = e.touches[0].clientY;
        swipingRef.current = true;
    }, []);

    const handleTouchMove = useCallback((e) => {
        if (!swipingRef.current) return;
        const diff = e.touches[0].clientY - touchStartY.current;
        if (diff > 0) {
            swipeYRef.current = diff;
            setSwipeY(diff);
        }
    }, []);

    const handleTouchEnd = useCallback(() => {
        if (!swipingRef.current) return;
        swipingRef.current = false;
        if (swipeYRef.current > 140) {
            toggleFullPlayer(false);
            setTimeout(() => {
                swipeYRef.current = 0;
                setSwipeY(0);
            }, 350);
        } else {
            swipeYRef.current = 0;
            setSwipeY(0);
        }
    }, [toggleFullPlayer]);

    const [lyricsMod, setLyricsMod] = useState(null);

    useEffect(() => {
        if (!isOpen || lyricsMod) return;
        let alive = true;
        loadLyrics().then((m) => { if (alive && m) setLyricsMod(m); });
        return () => { alive = false; };
    }, [isOpen, lyricsMod]);

    const resolvedLyrics = useMemo(() => {
        if (!track) return [];
        const title = track.title?.toLowerCase() || "";
        const lx = lyricsMod;

        if (lx) {
            const registryLyrics = getLyricsForTitle(title);
            if (registryLyrics) return registryLyrics;
        }

        return track.lyrics || [];
    }, [track, lyricsMod]);

    if (!isOpen || !track) return null;

    const sliderValue = dragValue !== null ? dragValue : currentTime;
    const hasLyrics = resolvedLyrics && resolvedLyrics.length > 0;
    const isFav = favoriteIds.has(track.id);
    const showLyrics = lyricsOverride === null ? settings.subtitles !== false : lyricsOverride;

    const handleLike = (e) => {
        e.stopPropagation();
        toggleFavorite(track);
    };

    const showLyricsCol = showLyrics && hasLyrics;
    const lyricsOnly = isMobile && showLyricsCol;
    const hasValidCover = Boolean(track.cover) && track.cover !== DEFAULT_COVER && brokenCoverUrl !== track.cover;

    const coverBlock = hasValidCover ? (
        <Box
            component="img"
            src={track.cover}
            alt={track.title}
            onError={() => setBrokenCoverUrl(track.cover)}
            sx={{
                width: "min(100%, 46vh)",
                aspectRatio: "1 / 1",
                borderRadius: "14px",
                boxShadow: "0 30px 70px rgba(0,0,0,0.55)",
                objectFit: "cover",
                alignSelf: "center",
            }}
        />
    ) : (
        <Box
            sx={{
                width: "min(100%, 46vh)",
                aspectRatio: "1 / 1",
                borderRadius: "14px",
                boxShadow: "0 30px 70px rgba(0,0,0,0.55)",
                alignSelf: "center",
                background: "linear-gradient(145deg, #24242b 0%, #141418 100%)",
                border: "1px solid rgba(255,255,255,0.08)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
            }}
        >
            <Box
                sx={{
                    width: 112,
                    height: 112,
                    borderRadius: "50%",
                    bgcolor: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(255,255,255,0.12)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "rgba(255,255,255,0.88)",
                }}
            >
                <QuestionRoundedIcon sx={{ fontSize: 56 }} />
            </Box>
        </Box>
    );

    const titleBlock = (
        <Box sx={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 1 }}>
            {lyricsOnly && (
                hasValidCover ? (
                    <Box
                        component="img"
                        src={track.cover}
                        alt=""
                        onError={() => setBrokenCoverUrl(track.cover)}
                        sx={{ width: 52, height: 52, borderRadius: "8px", objectFit: "cover", flexShrink: 0 }}
                    />
                ) : (
                    <Box
                        sx={{
                            width: 52,
                            height: 52,
                            borderRadius: "8px",
                            bgcolor: "#23232a",
                            border: "1px solid rgba(255,255,255,0.1)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            color: "rgba(255,255,255,0.85)",
                            flexShrink: 0,
                        }}
                    >
                        <QuestionRoundedIcon sx={{ fontSize: 26 }} />
                    </Box>
                )
            )}
            <Box sx={{ minWidth: 0, flex: 1 }}>
                <Typography noWrap sx={{ fontSize: lyricsOnly ? "16px" : "20px", fontWeight: 700, lineHeight: 1.2, fontFamily: FONT }}>
                    {track.title}
                </Typography>
                <Typography noWrap sx={{ fontSize: lyricsOnly ? "13px" : "15px", color: "rgba(255,255,255,0.6)", mt: 0.3, fontFamily: FONT }}>
                    {track.author}
                </Typography>
            </Box>
            <Box
                component="img"
                src="/7.png"
                alt="AtomGlide Music"
                sx={{
                    width: lyricsOnly ? 24 : 28,
                    height: lyricsOnly ? 24 : 28,
                    objectFit: "contain",
                    flexShrink: 0,
                    opacity: 0.85,
                }}
            />
        </Box>
    );

    const progressBlock = (
        <Box sx={{ width: "100%" }}>
            <Slider
                size="small"
                value={sliderValue}
                min={0}
                max={duration || 1}
                onChange={(_, val) => setDragValue(val)}
                onChangeCommitted={(_, val) => {
                    if (onSeek) onSeek(val);
                    setDragValue(null);
                }}
                sx={{
                    color: "rgba(255,255,255,0.9)",
                    height: 4,
                    p: "10px 0",
                    "& .MuiSlider-rail": { opacity: 0.25 },
                    "& .MuiSlider-thumb": { width: 0, height: 0, transition: "0.15s" },
                    "&:hover .MuiSlider-thumb, & .MuiSlider-thumb.Mui-active": { width: 12, height: 12, boxShadow: "none" },
                }}
            />
            <Box sx={{ display: "flex", justifyContent: "space-between", mt: -0.5 }}>
                <Typography sx={{ fontSize: "11px", color: "rgba(255,255,255,0.55)", fontVariantNumeric: "tabular-nums" }}>
                    {formatTime(sliderValue)}
                </Typography>
                <Typography sx={{ fontSize: "11px", color: "rgba(255,255,255,0.55)", fontVariantNumeric: "tabular-nums" }}>
                    -{formatTime(duration - sliderValue)}
                </Typography>
            </Box>
        </Box>
    );

    const controlsBlock = (
        <Box sx={{ width: "100%", display: "flex", flexDirection: "column", gap: 1.5 }}>
            <Box sx={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <IconButton
                    onClick={toggleShuffle}
                    title={shuffle ? "Перемешивание включено" : "Перемешивание выключено"}
                    sx={{ color: shuffle ? "#fff" : "rgba(255,255,255,0.45)", bgcolor: shuffle ? "rgba(255,255,255,0.14)" : "transparent" }}
                >
                    <ShuffleRoundedIcon sx={{ fontSize: 22 }} />
                </IconButton>
                <Box sx={{ display: "flex", alignItems: "center", gap: 3 }}>
                    <IconButton onClick={onPrev} sx={{ color: "#fff" }}>
                        <SkipPreviousIcon sx={{ fontSize: 38 }} />
                    </IconButton>
                    <IconButton onClick={onTogglePlay} sx={{ color: "#fff" }}>
                        {isPlaying ? <PauseIcon sx={{ fontSize: 56 }} /> : <PlayArrowIcon sx={{ fontSize: 56 }} />}
                    </IconButton>
                    <IconButton onClick={onNext} sx={{ color: "#fff" }}>
                        <SkipNextIcon sx={{ fontSize: 38 }} />
                    </IconButton>
                </Box>
                <IconButton
                    onClick={cycleRepeatMode}
                    title={repeatMode === "one" ? "Повтор трека" : repeatMode === "all" ? "Повтор очереди" : "Без повтора"}
                    sx={{ color: repeatMode !== "off" ? "#fff" : "rgba(255,255,255,0.45)", bgcolor: repeatMode !== "off" ? "rgba(255,255,255,0.14)" : "transparent" }}
                >
                    {repeatMode === "one" ? <RepeatOneRoundedIcon sx={{ fontSize: 22 }} /> : <RepeatRoundedIcon sx={{ fontSize: 22 }} />}
                </IconButton>
            </Box>

            <Box sx={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 1.5 }}>
                <IconButton
                    onClick={(e) => setSleepMenuAnchor(e.currentTarget)}
                    title="Таймер сна"
                    sx={{
                        color: sleepTimerRemaining > 0 ? "#fff" : "rgba(255,255,255,0.6)",
                        bgcolor: sleepTimerRemaining > 0 ? "rgba(255,255,255,0.18)" : "rgba(255,255,255,0.08)",
                        borderRadius: "999px",
                        px: sleepTimerRemaining > 0 ? 1.5 : 1,
                        gap: 0.5,
                    }}
                >
                    <TimerRoundedIcon sx={{ fontSize: 19 }} />
                    {sleepTimerRemaining > 0 && (
                        <Typography sx={{ fontSize: "12px", fontWeight: 600 }}>{formatTimerShort(sleepTimerRemaining)}</Typography>
                    )}
                </IconButton>

                <IconButton
                    onClick={(e) => setEqMenuAnchor(e.currentTarget)}
                    title="Эквалайзер"
                    sx={{
                        color: eqPreset !== "flat" ? "#fff" : "rgba(255,255,255,0.6)",
                        bgcolor: eqPreset !== "flat" ? "rgba(255,255,255,0.18)" : "rgba(255,255,255,0.08)",
                    }}
                >
                    <EqSlidersRoundedIcon sx={{ fontSize: 19 }} />
                </IconButton>

                <IconButton
                    onClick={handleShareTrack}
                    title="Поделиться треком"
                    sx={{ color: "rgba(255,255,255,0.75)", bgcolor: "rgba(255,255,255,0.08)" }}
                >
                    <ShareRoundedIcon sx={{ fontSize: 19 }} />
                </IconButton>

                <IconButton
                    onClick={() => {
                        toggleFullPlayer(false);
                        router.push(`/cards?track=${encodeURIComponent(String(track.id))}`);
                    }}
                    title="Создать карточку с текстом"
                    sx={{ color: "rgba(255,255,255,0.75)", bgcolor: "rgba(255,255,255,0.08)" }}
                >
                    <ImageRoundedIcon sx={{ fontSize: 19 }} />
                </IconButton>

                <IconButton
                    onClick={handleLike}
                    title={isFav ? "Убрать из избранного" : "В избранное"}
                    sx={{ color: isFav ? "#ff2d55" : "rgba(255,255,255,0.75)", bgcolor: "rgba(255,255,255,0.08)" }}
                >
                    {isFav ? <FavoriteIcon sx={{ fontSize: 19, color: "#ff2d55" }} /> : <FavoriteBorderIcon sx={{ fontSize: 19 }} />}
                </IconButton>
            </Box>
        </Box>
    );

    const lyricsBlock = (
        <Box sx={{ width: "100%", height: "100%", minHeight: 0 }}>
            <LyricsView
                lyrics={resolvedLyrics}
                currentTime={currentTime}
                audioRef={audioRef}
                onSeek={onSeek}
                isMobileView={isMobile}
            />
        </Box>
    );

    return (
        <Slide direction="up" in={isOpen} timeout={180}>
            <Box
                className="sf-pro"
                sx={{
                    position: "fixed",
                    inset: 0,
                    zIndex: 9999,
                    width: "100%",
                    height: isMobile ? "100dvh" : "auto",
                    bgcolor: isMobile ? "#000" : "#0b0b0d",
                    color: "#ffffff",
                    overflow: "hidden",
                    userSelect: isMobile ? "none" : "auto",
                    display: isMobile ? "block" : "flex",
                    flexDirection: "column",
                    p: isMobile ? 0 : 4,
                    boxSizing: "border-box",
                    fontFamily: FONT,
                }}
            >
                {isMobile ? (
                    <Box
                        onTouchStart={handleTouchStart}
                        onTouchMove={handleTouchMove}
                        onTouchEnd={handleTouchEnd}
                        sx={{
                            position: "absolute",
                            inset: 0,
                            transform: `translateY(${swipeY}px)`,
                            transition: swipeY === 0 ? "transform 0.3s cubic-bezier(0.33, 1, 0.68, 1)" : "none",
                        }}
                    >
                        <Box sx={{ position: "absolute", top: 0, left: 0, right: 0, height: "55%", zIndex: 1 }}>
                            <IconButton
                                className="perf-glass"
                                onClick={() => toggleFullPlayer(false)}
                                sx={{
                                    position: "absolute",
                                    top: "calc(env(safe-area-inset-top) + 12px)",
                                    left: 16,
                                    zIndex: 10,
                                    color: "#fff",
                                    bgcolor: "rgba(0,0,0,0.4)",
                                    backdropFilter: "blur(20px)",
                                    "&:hover": { bgcolor: "rgba(0,0,0,0.6)" },
                                }}
                            >
                                <KeyboardArrowDownIcon sx={{ fontSize: 30 }} />
                            </IconButton>

                            {hasLyrics && (
                                <IconButton
                                    className="perf-glass"
                                    onClick={() => setLyricsOverride(!showLyrics)}
                                    sx={{
                                        position: "absolute",
                                        top: "calc(env(safe-area-inset-top) + 12px)",
                                        right: 16,
                                        zIndex: 10,
                                        color: showLyrics ? "#fff" : "rgba(255,255,255,0.5)",
                                        bgcolor: "rgba(0,0,0,0.4)",
                                        backdropFilter: "blur(20px)",
                                    }}
                                >
                                    {showLyrics ? <SubtitlesIcon /> : <SubtitlesOutlinedIcon />}
                                </IconButton>
                            )}

                            {hasValidCover ? (
                                <Box
                                    component="img"
                                    src={track.cover}
                                    alt=""
                                    onError={() => setBrokenCoverUrl(track.cover)}
                                    sx={{ display: "block", width: "100%", height: "100%", objectFit: "cover", objectPosition: "center center" }}
                                />
                            ) : (
                                <Box
                                    sx={{
                                        width: "100%",
                                        height: "100%",
                                        background: "linear-gradient(160deg, #23232a 0%, #111114 100%)",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                    }}
                                >
                                    <Box
                                        sx={{
                                            width: 112,
                                            height: 112,
                                            borderRadius: "50%",
                                            bgcolor: "rgba(255,255,255,0.06)",
                                            border: "1px solid rgba(255,255,255,0.12)",
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            color: "rgba(255,255,255,0.88)",
                                        }}
                                    >
                                        <QuestionRoundedIcon sx={{ fontSize: 56 }} />
                                    </Box>
                                </Box>
                            )}

                            {hasLyrics && showLyrics && (
                                <Box
                                    className="mobile-lyrics-zone perf-glass"
                                    sx={{
                                        position: "absolute",
                                        bottom: 12,
                                        left: 12,
                                        right: 12,
                                        height: "150px",
                                        zIndex: 5,
                                        borderRadius: "20px",
                                        bgcolor: "rgba(0,0,0,0.38)",
                                        backdropFilter: "blur(16px)",
                                        border: "1px solid rgba(255,255,255,0.1)",
                                        overflow: "hidden",
                                    }}
                                >
                                    <LyricsView lyrics={resolvedLyrics} currentTime={currentTime} audioRef={audioRef} onSeek={onSeek} isMobileView compact />
                                </Box>
                            )}
                        </Box>

                        <Box
                            sx={{
                                position: "absolute",
                                bottom: 0,
                                left: 0,
                                right: 0,
                                height: "48%",
                                background: "linear-gradient(180deg, #1f1f1f 0%, #0a0a0a 100%)",
                                borderTopLeftRadius: "32px",
                                borderTopRightRadius: "32px",
                                zIndex: 2,
                                px: 3,
                                pt: 3,
                                pb: "calc(env(safe-area-inset-bottom) + 16px)",
                                display: "flex",
                                flexDirection: "column",
                                boxShadow: "0px -12px 40px rgba(0,0,0,0.25)",
                            }}
                        >
                            <Box sx={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", mb: 1 }}>
                                <Box sx={{ minWidth: 0, flex: 1, pr: 2 }}>
                                    <Typography noWrap sx={{ color: "#fff", fontSize: "18px", fontWeight: 500, mt: 0.5 }}>
                                        {track.author}
                                    </Typography>
                                </Box>

                                <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
                                    <IconButton
                                        onClick={toggleShuffle}
                                        sx={{
                                            bgcolor: shuffle ? "rgba(255,255,255,0.22)" : "rgba(255,255,255,0.08)",
                                            color: shuffle ? "#fff" : "rgba(255,255,255,0.55)",
                                            width: 38,
                                            height: 38,
                                        }}
                                    >
                                        <ShuffleRoundedIcon sx={{ fontSize: 18 }} />
                                    </IconButton>

                                    <IconButton
                                        onClick={cycleRepeatMode}
                                        sx={{
                                            bgcolor: repeatMode !== "off" ? "rgba(255,255,255,0.22)" : "rgba(255,255,255,0.08)",
                                            color: repeatMode !== "off" ? "#fff" : "rgba(255,255,255,0.55)",
                                            width: 38,
                                            height: 38,
                                        }}
                                    >
                                        {repeatMode === "one" ? <RepeatOneRoundedIcon sx={{ fontSize: 18 }} /> : <RepeatRoundedIcon sx={{ fontSize: 18 }} />}
                                    </IconButton>

                                    <IconButton
                                        onClick={(e) => setSleepMenuAnchor(e.currentTarget)}
                                        sx={{
                                            bgcolor: sleepTimerRemaining > 0 ? "rgba(255,255,255,0.22)" : "rgba(255,255,255,0.08)",
                                            color: sleepTimerRemaining > 0 ? "#fff" : "rgba(255,255,255,0.65)",
                                            width: 38,
                                            height: 38,
                                        }}
                                    >
                                        <TimerRoundedIcon sx={{ fontSize: 18 }} />
                                    </IconButton>

                                    <IconButton
                                        onClick={(e) => setEqMenuAnchor(e.currentTarget)}
                                        sx={{
                                            bgcolor: eqPreset !== "flat" ? "rgba(255,255,255,0.22)" : "rgba(255,255,255,0.08)",
                                            color: eqPreset !== "flat" ? "#fff" : "rgba(255,255,255,0.65)",
                                            width: 38,
                                            height: 38,
                                        }}
                                    >
                                        <EqSlidersRoundedIcon sx={{ fontSize: 18 }} />
                                    </IconButton>

                                    <IconButton
                                        onClick={handleShareTrack}
                                        sx={{
                                            bgcolor: "rgba(255,255,255,0.08)",
                                            color: "#fff",
                                            width: 38,
                                            height: 38,
                                        }}
                                    >
                                        <ShareRoundedIcon sx={{ fontSize: 18 }} />
                                    </IconButton>

                                    <IconButton
                                        onClick={handleLike}
                                        sx={{
                                            bgcolor: "rgba(255,255,255,0.12)",
                                            color: isFav ? "#ff2d55" : "#fff",
                                            width: 42,
                                            height: 42,
                                            transition: "transform 0.2s",
                                            "&:active": { transform: "scale(0.9)" },
                                        }}
                                    >
                                        {isFav ? <FavoriteIcon sx={{ color: "#ff2d55" }} /> : <FavoriteBorderIcon sx={{ color: "#fff" }} />}
                                    </IconButton>
                                </Box>
                            </Box>

                            <Box sx={{ mt: "auto" }}>
                                <Box
                                    component="img"
                                    src="/7.png"
                                    alt="AtomGlide Music"
                                    sx={{
                                        width: 24,
                                        height: 24,
                                        objectFit: "contain",
                                        display: "block",
                                        mb: 0.75,
                                        opacity: 0.85,
                                    }}
                                />
                                <Typography noWrap sx={{ fontWeight: 800, color: "#fff", fontSize: "28px", lineHeight: 1.1, letterSpacing: "-0.5px", mb: 2 }}>
                                    {track.title}
                                </Typography>

                                <Box sx={{ width: "100%", mt: 1, mb: 1.5 }}>
                                    <Slider
                                        size="small"
                                        value={sliderValue}
                                        min={0}
                                        max={duration || 1}
                                        onChange={(_, val) => setDragValue(val)}
                                        onChangeCommitted={(_, val) => { if (onSeek) onSeek(val); setDragValue(null); }}
                                        sx={{
                                            color: "#fff",
                                            height: 4,
                                            padding: "10px 0",
                                            "& .MuiSlider-thumb": { width: 12, height: 12, backgroundColor: "#fff", "&::before": { boxShadow: "none" }, "&:hover, &.Mui-active": { width: 14, height: 14 } },
                                            "& .MuiSlider-track": { border: "none", opacity: 0.9 },
                                            "& .MuiSlider-rail": { opacity: 0.2, backgroundColor: "#fff" },
                                        }}
                                    />
                                    <Box sx={{ display: "flex", justifyContent: "space-between", mt: -0.5 }}>
                                        <Typography sx={{ color: "rgba(255,255,255,0.6)", fontSize: "12px", fontWeight: 500, fontVariantNumeric: "tabular-nums" }}>
                                            {formatTime(sliderValue)}
                                        </Typography>
                                        <Typography sx={{ color: "rgba(255,255,255,0.6)", fontSize: "12px", fontWeight: 500, fontVariantNumeric: "tabular-nums" }}>
                                            {formatTime(duration)}
                                        </Typography>
                                    </Box>
                                </Box>

                                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1, mt: "auto" }}>
                                    <IconButton onClick={onPrev} sx={{ color: "#fff", bgcolor: "rgba(255,255,255,0.12)", width: 44, height: 44 }}>
                                        <SkipPreviousIcon sx={{ fontSize: 26 }} />
                                    </IconButton>

                                    <IconButton onClick={() => onSeek && onSeek(Math.max(currentTime - 10, 0))} sx={{ color: "#fff", bgcolor: "rgba(255,255,255,0.12)", width: 44, height: 44 }}>
                                        <Replay10Icon sx={{ fontSize: 22 }} />
                                    </IconButton>

                                    <Box
                                        onClick={onTogglePlay}
                                        sx={{
                                            flex: 1,
                                            height: 52,
                                            bgcolor: "#fff",
                                            borderRadius: "26px",
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            cursor: "pointer",
                                            boxShadow: "0 8px 20px rgba(0,0,0,0.35)",
                                            transition: "all 0.2s ease-in-out",
                                            "&:active": { opacity: 0.8, transform: "scale(0.97)" },
                                        }}
                                    >
                                        <Box sx={{ display: "flex", alignItems: "center", gap: 1, color: "#111" }}>
                                            {isPlaying ? <PauseIcon sx={{ fontSize: 22 }} /> : <PlayArrowIcon sx={{ fontSize: 22 }} />}
                                            <Typography sx={{ fontWeight: 700, fontSize: "15px", letterSpacing: "-0.2px" }}>
                                                {isPlaying ? "Пауза" : "Слушать"}
                                            </Typography>
                                        </Box>
                                    </Box>

                                    <IconButton onClick={() => onSeek && onSeek(Math.min(currentTime + 10, duration))} sx={{ color: "#fff", bgcolor: "rgba(255,255,255,0.12)", width: 44, height: 44 }}>
                                        <Forward10Icon sx={{ fontSize: 22 }} />
                                    </IconButton>

                                    <IconButton onClick={onNext} sx={{ color: "#fff", bgcolor: "rgba(255,255,255,0.12)", width: 44, height: 44 }}>
                                        <SkipNextIcon sx={{ fontSize: 26 }} />
                                    </IconButton>
                                </Box>
                            </Box>
                        </Box>
                    </Box>
                ) : (
                    <>
                {hasValidCover && (
                    <Box
                        className="perf-blur-player"
                        sx={{
                            position: "absolute",
                            inset: -60,
                            zIndex: -2,
                            backgroundImage: `url(${track.cover})`,
                            backgroundSize: "cover",
                            backgroundPosition: "center",
                            filter: "blur(60px) brightness(0.5) saturate(1.7)",
                            transform: "scale(1.15)",
                            transition: "background-image 0.6s ease",
                        }}
                    />
                )}
                <Box
                    sx={{
                        position: "absolute",
                        inset: 0,
                        zIndex: -1,
                        background: hasValidCover
                            ? "linear-gradient(180deg, rgba(0,0,0,0.25) 0%, rgba(0,0,0,0.55) 100%)"
                            : "linear-gradient(180deg, #16161b 0%, #0b0b0d 100%)",
                    }}
                />

                <Box sx={{ display: "flex", justifyContent: "center", width: "100%", zIndex: 10, flexShrink: 0, pb: 1 }}>
                    <Box
                        onClick={() => toggleFullPlayer(false)}
                        sx={{
                            width: "42px",
                            height: "5px",
                            backgroundColor: "rgba(255, 255, 255, 0.4)",
                            borderRadius: "10px",
                            cursor: "pointer",
                            transition: "all 0.2s ease",
                            "&:hover": { backgroundColor: "rgba(255, 255, 255, 0.8)", width: "80px" },
                        }}
                    />
                </Box>

                    <Box
                        sx={{
                            flex: 1,
                            minHeight: 0,
                            display: "grid",
                            gridTemplateColumns: showLyricsCol ? "minmax(340px, 440px) minmax(0, 1fr)" : "minmax(340px, 440px)",
                            columnGap: "clamp(32px, 6vw, 96px)",
                            justifyContent: "center",
                            width: "100%",
                            maxWidth: "1500px",
                            mx: "auto",
                            alignItems: "center",
                            zIndex: 2,
                        }}
                    >
                        <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5, width: "100%" }}>
                            {coverBlock}
                            {titleBlock}
                            {progressBlock}
                            {controlsBlock}
                        </Box>

                        {showLyricsCol && <Box sx={{ height: "100%", minHeight: 0 }}>{lyricsBlock}</Box>}
                    </Box>

                <IconButton
                    className="perf-glass"
                    onClick={() => setLyricsOverride(!showLyrics)}
                    disabled={!hasLyrics}
                    sx={{
                        position: "absolute",
                        right: 28,
                        bottom: 28,
                        zIndex: 11,
                        color: "#fff",
                        bgcolor: showLyricsCol ? "rgba(255,255,255,0.28)" : "rgba(255,255,255,0.12)",
                        backdropFilter: "blur(12px)",
                        "&:hover": { bgcolor: "rgba(255,255,255,0.38)" },
                    }}
                >
                    {showLyricsCol ? <SubtitlesIcon /> : <SubtitlesOutlinedIcon />}
                </IconButton>
                    </>
                )}
                <Menu
                    anchorEl={sleepMenuAnchor}
                    open={Boolean(sleepMenuAnchor)}
                    onClose={() => setSleepMenuAnchor(null)}
                    sx={{ zIndex: 10050, "& .MuiPaper-root": { bgcolor: "#1c1c20", color: "#fff", borderRadius: "14px", border: "1px solid rgba(255,255,255,0.12)" } }}
                >
                    {[
                        { label: "Выключить таймер", min: 0 },
                        { label: "15 минут", min: 15 },
                        { label: "30 минут", min: 30 },
                        { label: "45 минут", min: 45 },
                        { label: "60 минут", min: 60 },
                    ].map((opt) => (
                        <MenuItem
                            key={opt.min}
                            onClick={() => {
                                setSleepTimer(opt.min);
                                setSleepMenuAnchor(null);
                                setShareSnack(opt.min ? `Таймер сна: ${opt.min} мин` : "Таймер сна выключен");
                            }}
                            sx={{ fontSize: "14px", "&:hover": { bgcolor: "rgba(255,255,255,0.08)" } }}
                        >
                            {opt.label}
                        </MenuItem>
                    ))}
                </Menu>

                <Menu
                    anchorEl={eqMenuAnchor}
                    open={Boolean(eqMenuAnchor)}
                    onClose={() => setEqMenuAnchor(null)}
                    sx={{ zIndex: 10050, "& .MuiPaper-root": { bgcolor: "#1c1c20", color: "#fff", borderRadius: "14px", border: "1px solid rgba(255,255,255,0.12)" } }}
                >
                    {EQ_PRESETS.map((preset) => (
                        <MenuItem
                            key={preset.id}
                            selected={eqPreset === preset.id}
                            onClick={() => {
                                setEqPreset(preset.id);
                                setEqMenuAnchor(null);
                                setShareSnack(`Эквалайзер: ${preset.label}`);
                            }}
                            sx={{
                                fontSize: "14px",
                                "&.Mui-selected": { bgcolor: "rgba(255,255,255,0.14)", fontWeight: 700 },
                                "&:hover": { bgcolor: "rgba(255,255,255,0.08)" },
                            }}
                        >
                            {preset.label}
                        </MenuItem>
                    ))}
                </Menu>

                <Snackbar
                    open={Boolean(shareSnack)}
                    autoHideDuration={2200}
                    onClose={() => setShareSnack("")}
                    message={shareSnack}
                    anchorOrigin={{ vertical: "top", horizontal: "center" }}
                    sx={{ zIndex: 10060, "& .MuiSnackbarContent-root": { bgcolor: "#1c1c20", color: "#fff", borderRadius: "12px", fontSize: "13.5px" } }}
                />
            </Box>
        </Slide>
    );
}
