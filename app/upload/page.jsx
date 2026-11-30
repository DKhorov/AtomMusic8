"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import LinearProgress from "@mui/material/LinearProgress";
import Paper from "@mui/material/Paper";
import { api } from "../lib/axios";
import { useAuth } from "../context/AuthContext";
import { useMusic } from "../context/MusicContext";
import { addMyUpload } from "../lib/myUploads";
import { formatTrackRow, normalizeImageUrl, DEFAULT_COVER } from "../lib/trackFormat";
import {
    ArrowBackRoundedIcon,
    CloudUploadRoundedIcon,
    ImageRoundedIcon,
    DeleteRoundedIcon,
    PlayArrowRoundedIcon,
    PauseRoundedIcon,
    CloseRoundedIcon,
    UploadRoundedIcon,
} from "../components/icons";

const AUDIO_EXT_RE = /\.(mp3|flac|wav|m4a|ogg|aac|opus|wma|aiff|alac)$/i;
const MAX_FILE_BYTES = 40 * 1024 * 1024;

function formatFileSize(bytes) {
    if (!bytes) return "0 Б";
    const k = 1024;
    const sizes = ["Б", "КБ", "МБ", "ГБ"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
}

function formatDuration(seconds) {
    if (!seconds || isNaN(seconds)) return "";
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, "0")}`;
}

function parseFilename(filename) {
    const cleanName = filename.replace(/\.[^/.]+$/, "");
    if (cleanName.includes(" - ")) {
        const parts = cleanName.split(" - ");
        return {
            artist: parts[0].trim(),
            title: parts.slice(1).join(" - ").trim(),
        };
    }
    return {
        artist: "",
        title: cleanName.trim(),
    };
}

const inputSx = {
    "& .MuiOutlinedInput-root": {
        borderRadius: "12px",
        bgcolor: "rgba(255,255,255,0.03)",
        "& fieldset": { borderColor: "rgba(255,255,255,0.12)" },
        "&:hover fieldset": { borderColor: "rgba(255,255,255,0.3)" },
        "&.Mui-focused fieldset": { borderColor: "#fff" },
    },
    "& .MuiInputLabel-root": { color: "rgba(255,255,255,0.55)" },
    "& .MuiInputLabel-root.Mui-focused": { color: "#fff" },
    "& .MuiInputBase-input": { color: "#fff" },
};

export default function UploadPage() {
    const router = useRouter();
    const { isAuthed, loading, user, requestLogin } = useAuth();
    const { setTracks } = useMusic();
    const [mounted, setMounted] = useState(false);

    const [audioFile, setAudioFile] = useState(null);
    const [title, setTitle] = useState("");
    const [artist, setArtist] = useState("");
    const [duration, setDuration] = useState(0);

    const [coverFile, setCoverFile] = useState(null);
    const [coverPreview, setCoverPreview] = useState(null);

    const [isPreviewPlaying, setIsPreviewPlaying] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "info" });

    const fileInputRef = useRef(null);
    const coverInputRef = useRef(null);
    const previewAudioRef = useRef(null);

    const showSnack = (message, severity = "info") => setSnackbar({ open: true, message, severity });
    const closeSnack = () => setSnackbar((prev) => ({ ...prev, open: false }));

    useEffect(() => {
        setMounted(true);
        return () => {
            if (previewAudioRef.current) previewAudioRef.current.pause();
        };
    }, []);

    useEffect(() => {
        if (!mounted || loading) return;
        const hasToken =
            typeof window !== "undefined" &&
            (Boolean(localStorage.getItem("accessToken")) || Boolean(localStorage.getItem("refreshToken")));
        if (!isAuthed && !hasToken && requestLogin) {
            requestLogin();
        }
    }, [isAuthed, loading, mounted, requestLogin]);

    const handleAudioPicked = (file) => {
        if (!file) return;
        const isAudio = file.type.startsWith("audio/") || AUDIO_EXT_RE.test(file.name);
        if (!isAudio) {
            showSnack("Выберите аудиофайл (MP3, M4A, WAV, FLAC, OGG, AAC)", "error");
            return;
        }
        if (file.size > MAX_FILE_BYTES) {
            showSnack("Файл слишком большой (максимум 40 МБ)", "error");
            return;
        }

        if (previewAudioRef.current) {
            previewAudioRef.current.pause();
            previewAudioRef.current = null;
        }
        setIsPreviewPlaying(false);
        setAudioFile(file);

        const parsed = parseFilename(file.name);
        setTitle(parsed.title || "");
        setArtist(parsed.artist || user?.username || "");

        const objUrl = URL.createObjectURL(file);
        const metaAudio = new Audio(objUrl);
        metaAudio.onloadedmetadata = () => {
            setDuration(Number.isFinite(metaAudio.duration) ? metaAudio.duration : 0);
            URL.revokeObjectURL(objUrl);
        };
        metaAudio.onerror = () => {
            setDuration(0);
            URL.revokeObjectURL(objUrl);
        };
    };

    const handleFileSelect = (e) => {
        const file = e.target.files?.[0];
        if (file) handleAudioPicked(file);
        e.target.value = "";
    };

    const handleCoverSelect = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (!file.type.startsWith("image/") && !/\.(png|jpe?g|webp|gif|heic)$/i.test(file.name)) {
            showSnack("Выберите изображение для обложки", "error");
            return;
        }
        if (coverPreview) URL.revokeObjectURL(coverPreview);
        setCoverFile(file);
        setCoverPreview(URL.createObjectURL(file));
        e.target.value = "";
    };

    const clearAudio = () => {
        if (previewAudioRef.current) {
            previewAudioRef.current.pause();
            previewAudioRef.current = null;
        }
        setIsPreviewPlaying(false);
        setAudioFile(null);
        setDuration(0);
    };

    const togglePreviewPlay = () => {
        if (!audioFile) return;
        if (isPreviewPlaying && previewAudioRef.current) {
            previewAudioRef.current.pause();
            setIsPreviewPlaying(false);
            return;
        }
        if (previewAudioRef.current) previewAudioRef.current.pause();
        const audio = new Audio(URL.createObjectURL(audioFile));
        previewAudioRef.current = audio;
        setIsPreviewPlaying(true);
        audio.play().catch(() => setIsPreviewPlaying(false));
        audio.onended = () => setIsPreviewPlaying(false);
    };

    const uploadSingleFile = async (file, category, onProgress) => {
        const payload = new FormData();
        payload.append("file", file);
        const res = await api.post(`/upload/${category}`, payload, {
            headers: { "Content-Type": "multipart/form-data" },
            onUploadProgress: (e) => {
                if (e.total && onProgress) {
                    onProgress(Math.round((e.loaded * 100) / e.total));
                }
            },
        });
        return res.data.files[0].savedName;
    };

    const handleUpload = async () => {
        if (!isAuthed) {
            requestLogin?.();
            return;
        }
        if (!audioFile) {
            showSnack("Сначала выберите аудиофайл", "error");
            return;
        }
        if (!title.trim()) {
            showSnack("Введите название трека", "error");
            return;
        }
        if (!artist.trim()) {
            showSnack("Введите имя исполнителя", "error");
            return;
        }

        setUploading(true);
        setProgress(5);

        try {
            const savedAudioName = await uploadSingleFile(audioFile, "audio", (p) => {
                setProgress(Math.max(5, Math.round(p * 0.65)));
            });

            let coverPath = "";
            if (coverFile) {
                setProgress(75);
                const savedCover = await uploadSingleFile(coverFile, "image");
                coverPath = `/storage/${savedCover}`;
            }

            setProgress(90);

            const cleanTitle = title.trim();
            const cleanArtist = artist.trim();

            const createRes = await api.post("/music", {
                title: cleanTitle,
                authors: [cleanArtist],
                genres: [cleanArtist],
                album: "",
                coverMain: coverPath,
                coverPlayer: coverPath,
                filePath: savedAudioName,
                duration: duration || 0,
            });

            const createdRaw = createRes.data?.track || createRes.data || {};
            const createdId = createdRaw.id || createdRaw.ID || 0;

            const savedTrack = createdId
                ? formatTrackRow({
                      ...createdRaw,
                      id: createdId,
                      title: cleanTitle,
                      genres: JSON.stringify([cleanArtist]),
                      coverMain: coverPath,
                  })
                : {
                      id: 0,
                      title: cleanTitle,
                      author: cleanArtist,
                      album: "",
                      cover: coverPath ? normalizeImageUrl(coverPath) : DEFAULT_COVER,
                      filePath: savedAudioName,
                      streamUrl: "",
                  };

            addMyUpload(savedTrack);

            try {
                const listRes = await api.get("/music/list");
                const normalized = (listRes.data.tracks || []).map(formatTrackRow);
                if (normalized.length > 0) setTracks(normalized);
            } catch {}

            setProgress(100);
            showSnack("Трек опубликован!", "success");

            setTimeout(() => {
                router.push("/");
            }, 700);
        } catch (err) {
            console.error(err);
            const msg = err.response?.data?.error || err.message || "Ошибка загрузки";
            showSnack(`Ошибка: ${msg}`, "error");
            setUploading(false);
            setProgress(0);
        }
    };

    if (!mounted || loading) {
        return (
            <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", flexGrow: 1, color: "#fff" }}>
                <Typography color="text.secondary">Загрузка...</Typography>
            </Box>
        );
    }

    if (!isAuthed) {
        return (
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", flexGrow: 1, px: 2 }}>
                <Paper
                    elevation={0}
                    sx={{
                        p: 4,
                        maxWidth: 380,
                        width: "100%",
                        borderRadius: "16px",
                        bgcolor: "rgba(255,255,255,0.03)",
                        border: "1px solid rgba(255,255,255,0.08)",
                        textAlign: "center",
                    }}
                >
                    <CloudUploadRoundedIcon sx={{ fontSize: 44, color: "rgba(255,255,255,0.7)", mb: 1.5 }} />
                    <Typography variant="h6" sx={{ fontWeight: 700, color: "#fff", mb: 1 }}>
                        Требуется вход
                    </Typography>
                    <Typography variant="body2" sx={{ color: "rgba(255,255,255,0.6)", mb: 3 }}>
                        Войдите в аккаунт, чтобы загрузить свой трек.
                    </Typography>
                    <Button
                        fullWidth
                        variant="contained"
                        onClick={() => requestLogin?.()}
                        sx={{
                            bgcolor: "#fff",
                            color: "#000",
                            fontWeight: 700,
                            borderRadius: "12px",
                            py: 1.25,
                            textTransform: "none",
                            "&:hover": { bgcolor: "rgba(255,255,255,0.88)" },
                        }}
                    >
                        Войти
                    </Button>
                </Paper>
            </Box>
        );
    }

    return (
        <Box
            sx={{
                flexGrow: 1,
                overflowY: "auto",
                WebkitOverflowScrolling: "touch",
                "&::-webkit-scrollbar": { display: "none" },
                scrollbarWidth: "none",
            }}
        >
            <Box
                sx={{
                    maxWidth: 480,
                    mx: "auto",
                    width: "100%",
                    px: { xs: 2, sm: 3 },
                    pt: { xs: "calc(12px + env(safe-area-inset-top, 0px))", sm: 4 },
                    pb: 4,
                    color: "#fff",
                }}
            >
                <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2.5 }}>
                    <IconButton
                        onClick={() => router.push("/")}
                        sx={{ color: "#a0a0a0", "&:hover": { color: "#fff", bgcolor: "rgba(255,255,255,0.06)" } }}
                    >
                        <ArrowBackRoundedIcon />
                    </IconButton>
                    <Typography sx={{ fontSize: { xs: "20px", sm: "24px" }, fontWeight: 700 }}>
                        Загрузить трек
                    </Typography>
                </Box>

                {/* Скрытый input БЕЗ accept, чтобы iPhone Файлы (iOS Safari / TG WebView) давали выбирать .mp3, .m4a, .wav, .flac */}
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileSelect}
                    style={{ display: "none" }}
                />

                {!audioFile ? (
                    <Box
                        onClick={() => fileInputRef.current?.click()}
                        sx={{
                            border: "2px dashed rgba(255,255,255,0.22)",
                            borderRadius: "16px",
                            p: { xs: 3.5, sm: 4.5 },
                            textAlign: "center",
                            cursor: "pointer",
                            bgcolor: "rgba(255,255,255,0.02)",
                            mb: 2.5,
                            transition: "all 0.2s",
                            "&:hover": {
                                borderColor: "rgba(255,255,255,0.5)",
                                bgcolor: "rgba(255,255,255,0.04)",
                            },
                            "&:active": { transform: "scale(0.99)" },
                        }}
                    >
                        <CloudUploadRoundedIcon sx={{ fontSize: 44, color: "rgba(255,255,255,0.55)", mb: 1 }} />
                        <Typography sx={{ fontSize: "16px", fontWeight: 700, mb: 0.5 }}>
                            Выберите аудиофайл
                        </Typography>
                        <Typography sx={{ fontSize: "12.5px", color: "rgba(255,255,255,0.5)", mb: 2 }}>
                            MP3, M4A, WAV, FLAC, OGG · до 40 МБ
                        </Typography>
                        <Button
                            variant="contained"
                            size="small"
                            onClick={(e) => {
                                e.stopPropagation();
                                fileInputRef.current?.click();
                            }}
                            sx={{
                                bgcolor: "#fff",
                                color: "#000",
                                fontWeight: 700,
                                borderRadius: "999px",
                                px: 2.5,
                                textTransform: "none",
                                "&:hover": { bgcolor: "rgba(255,255,255,0.88)" },
                            }}
                        >
                            Выбрать из файлов
                        </Button>
                    </Box>
                ) : (
                    <Paper
                        elevation={0}
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 1.5,
                            p: 1.5,
                            mb: 2.5,
                            borderRadius: "14px",
                            bgcolor: "rgba(255,255,255,0.05)",
                            border: "1px solid rgba(255,255,255,0.12)",
                        }}
                    >
                        <IconButton
                            onClick={togglePreviewPlay}
                            sx={{
                                bgcolor: isPreviewPlaying ? "#fff" : "rgba(255,255,255,0.12)",
                                color: isPreviewPlaying ? "#000" : "#fff",
                                flexShrink: 0,
                            }}
                        >
                            {isPreviewPlaying ? <PauseRoundedIcon /> : <PlayArrowRoundedIcon />}
                        </IconButton>

                        <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Typography noWrap sx={{ color: "#fff", fontSize: "14px", fontWeight: 600 }}>
                                {audioFile.name}
                            </Typography>
                            <Typography sx={{ color: "rgba(255,255,255,0.55)", fontSize: "12px" }}>
                                {formatFileSize(audioFile.size)}
                                {duration > 0 ? ` · ${formatDuration(duration)}` : ""}
                            </Typography>
                        </Box>

                        <IconButton
                            size="small"
                            onClick={clearAudio}
                            disabled={uploading}
                            sx={{ color: "rgba(255,255,255,0.5)", "&:hover": { color: "#f44336" } }}
                        >
                            <DeleteRoundedIcon sx={{ fontSize: 20 }} />
                        </IconButton>
                    </Paper>
                )}

                <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mb: 2.5 }}>
                    <TextField
                        fullWidth
                        label="Название трека"
                        placeholder="Например: Midnight City"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        disabled={uploading}
                        sx={inputSx}
                    />
                    <TextField
                        fullWidth
                        label="Исполнитель"
                        placeholder="Например: M83"
                        value={artist}
                        onChange={(e) => setArtist(e.target.value)}
                        disabled={uploading}
                        sx={inputSx}
                    />
                </Box>

                {/* Простая опциональная обложка */}
                <input
                    type="file"
                    ref={coverInputRef}
                    accept="image/*"
                    onChange={handleCoverSelect}
                    style={{ display: "none" }}
                />

                <Box
                    onClick={() => !uploading && coverInputRef.current?.click()}
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1.5,
                        p: 1.25,
                        mb: 3,
                        borderRadius: "14px",
                        border: "1px solid rgba(255,255,255,0.1)",
                        bgcolor: "rgba(255,255,255,0.02)",
                        cursor: uploading ? "default" : "pointer",
                        "&:hover": uploading ? undefined : { borderColor: "rgba(255,255,255,0.3)" },
                    }}
                >
                    <Box
                        sx={{
                            width: 48,
                            height: 48,
                            borderRadius: "10px",
                            bgcolor: "rgba(255,255,255,0.06)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            overflow: "hidden",
                            flexShrink: 0,
                        }}
                    >
                        {coverPreview ? (
                            <Box
                                component="img"
                                src={coverPreview}
                                alt="Обложка"
                                sx={{ width: "100%", height: "100%", objectFit: "cover" }}
                            />
                        ) : (
                            <ImageRoundedIcon sx={{ fontSize: 22, color: "rgba(255,255,255,0.45)" }} />
                        )}
                    </Box>

                    <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography sx={{ color: "#fff", fontSize: "14px", fontWeight: 600 }}>
                            {coverFile ? "Обложка выбрана" : "Добавить обложку"}
                        </Typography>
                        <Typography noWrap sx={{ color: "rgba(255,255,255,0.5)", fontSize: "12px" }}>
                            {coverFile ? coverFile.name : "Необязательно"}
                        </Typography>
                    </Box>

                    {coverFile && !uploading && (
                        <IconButton
                            size="small"
                            onClick={(e) => {
                                e.stopPropagation();
                                if (coverPreview) URL.revokeObjectURL(coverPreview);
                                setCoverFile(null);
                                setCoverPreview(null);
                            }}
                            sx={{ color: "rgba(255,255,255,0.5)" }}
                        >
                            <CloseRoundedIcon sx={{ fontSize: 18 }} />
                        </IconButton>
                    )}
                </Box>

                {uploading && (
                    <Box sx={{ mb: 2 }}>
                        <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.75 }}>
                            <Typography sx={{ fontSize: "12px", color: "rgba(255,255,255,0.7)" }}>
                                Загрузка трека...
                            </Typography>
                            <Typography sx={{ fontSize: "12px", fontWeight: 700 }}>
                                {progress}%
                            </Typography>
                        </Box>
                        <LinearProgress
                            variant="determinate"
                            value={progress}
                            sx={{
                                height: 6,
                                borderRadius: 3,
                                bgcolor: "rgba(255,255,255,0.1)",
                                "& .MuiLinearProgress-bar": { bgcolor: "#fff" },
                            }}
                        />
                    </Box>
                )}

                <Button
                    fullWidth
                    variant="contained"
                    onClick={handleUpload}
                    disabled={uploading || !audioFile}
                    startIcon={<UploadRoundedIcon />}
                    sx={{
                        bgcolor: "#fff",
                        color: "#000",
                        fontWeight: 700,
                        fontSize: "15px",
                        borderRadius: "14px",
                        py: 1.5,
                        textTransform: "none",
                        "&:hover": { bgcolor: "rgba(255,255,255,0.88)" },
                        "&.Mui-disabled": {
                            bgcolor: "rgba(255,255,255,0.12)",
                            color: "rgba(255,255,255,0.35)",
                        },
                    }}
                >
                    {uploading ? `Загрузка (${progress}%)` : "Опубликовать"}
                </Button>

                <Snackbar
                    open={snackbar.open}
                    autoHideDuration={4000}
                    onClose={closeSnack}
                    anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
                >
                    <Alert onClose={closeSnack} severity={snackbar.severity} sx={{ borderRadius: 2 }}>
                        {snackbar.message}
                    </Alert>
                </Snackbar>
            </Box>
        </Box>
    );
}
