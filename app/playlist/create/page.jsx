"use client";

import { useState, useEffect, useMemo } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import Chip from "@mui/material/Chip";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import InputAdornment from "@mui/material/InputAdornment";
import FormControlLabel from "@mui/material/FormControlLabel";
import Switch from "@mui/material/Switch";
import { useRouter } from "next/navigation";
import { api } from "../../lib/axios";
import { useAuth } from "../../context/AuthContext";
import { PlaylistPlayRoundedIcon, AddRoundedIcon, SearchRoundedIcon, ArrowBackRoundedIcon } from "../../components/icons";

const BENZIN_FONT = "var(--font-benzin), Benzin, sans-serif";
const SF_PRO_FONT = "var(--font-sf-rounded), 'SF Pro Rounded', -apple-system, BlinkMacSystemFont, sans-serif";
const PAGE_SIZE = 20;

const resolveImageUrl = (path) => {
    if (!path) return "/5.png";
    let clean = String(path).trim();
    if (!clean) return "/5.png";
    if (clean.startsWith("http://") || clean.startsWith("https://") || clean.startsWith("//")) return clean;
    clean = clean.replace(/^\/+/, "");
    return clean.startsWith("storage/") ? `https://music.atomglide.com/${clean}` : `https://music.atomglide.com/storage/${clean}`;
};

const formatAuthors = (raw) => {
    if (!raw) return "Неизвестный исполнитель";
    try {
        const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
        if (Array.isArray(parsed)) return parsed.join(", ");
        return String(parsed);
    } catch {
        return String(raw);
    }
};

const inputStyleProps = {
    InputLabelProps: {
        sx: {
            color: "rgba(255, 255, 255, 0.65)",
            fontFamily: SF_PRO_FONT,
            "&.Mui-focused": { color: "#FFFFFF" },
        },
    },
    FormHelperTextProps: {
        sx: {
            color: "rgba(255, 255, 255, 0.48)",
            fontFamily: SF_PRO_FONT,
        },
    },
    sx: {
        "& .MuiInputBase-input": {
            color: "#FFFFFF",
            fontFamily: SF_PRO_FONT,
            fontSize: "16px",
        },
        "& .MuiInputBase-input::placeholder": {
            fontFamily: SF_PRO_FONT,
            color: "rgba(255, 255, 255, 0.45)",
            opacity: 1,
        },
        "& .MuiOutlinedInput-root": {
            bgcolor: "rgba(255, 255, 255, 0.04)",
            borderRadius: "12px",
            "& fieldset": { borderColor: "rgba(255, 255, 255, 0.2)" },
            "&:hover fieldset": { borderColor: "rgba(255, 255, 255, 0.4)" },
            "&.Mui-focused fieldset": { borderColor: "#FFFFFF" },
        },
    },
};

function getPageNumbers(current, total) {
    if (total <= 7) {
        return Array.from({ length: total }, (_, i) => i + 1);
    }
    const pages = [1];
    if (current > 3) pages.push("...");
    const start = Math.max(2, current - 1);
    const end = Math.min(total - 1, current + 1);
    for (let i = start; i <= end; i += 1) pages.push(i);
    if (current < total - 2) pages.push("...");
    pages.push(total);
    return pages;
}

export default function CreatePlaylistPage() {
    const router = useRouter();
    const { isAuthed, requestLogin } = useAuth();

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [cover, setCover] = useState("");
    const [background, setBackground] = useState("");
    const [isPrivate, setIsPrivate] = useState(false);

    const [selectedTracks, setSelectedTracks] = useState([]);
    const [allTracks, setAllTracks] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [page, setPage] = useState(1);
    const [loadingTracks, setLoadingTracks] = useState(true);
    const [creating, setCreating] = useState(false);
    const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "info" });
    const [mounted, setMounted] = useState(false);

    const showSnack = (message, severity = "info") => setSnackbar({ open: true, message, severity });
    const closeSnack = () => setSnackbar((prev) => ({ ...prev, open: false }));

    useEffect(() => {
        setMounted(true);
    }, []);

    useEffect(() => {
        if (mounted && !isAuthed) requestLogin();
    }, [isAuthed, requestLogin, mounted]);

    useEffect(() => {
        if (!isAuthed) return;
        const fetchAllTracks = async () => {
            try {
                const res = await api.get("/music/list");
                const rawList = res.data.tracks || [];

                const tracks = rawList.map((t, idx) => {
                    const id = t.id ?? t.ID ?? idx;
                    const rawTitle = t.title ?? t.TITLE ?? "Без названия";
                    const rawAuthors = t.authors ?? t.AUTHORS ?? t.author ?? t.AUTHOR;
                    const rawCover = t.cover_main ?? t.COVER_MAIN ?? t.cover ?? t.COVER;

                    return {
                        id: Number(id) || id,
                        title: rawTitle,
                        author: formatAuthors(rawAuthors),
                        coverRaw: rawCover,
                        coverUrl: resolveImageUrl(rawCover),
                    };
                });

                setAllTracks(tracks);
            } catch (err) {
                console.error("Ошибка загрузки треков:", err);
                showSnack("Не удалось загрузить треки из каталога", "error");
            } finally {
                setLoadingTracks(false);
            }
        };
        fetchAllTracks();
    }, [isAuthed]);

    const filteredTracks = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();
        if (!query) return allTracks;
        return allTracks.filter(
            (t) => t.title.toLowerCase().includes(query) || t.author.toLowerCase().includes(query)
        );
    }, [searchQuery, allTracks]);

    const totalPages = Math.max(1, Math.ceil(filteredTracks.length / PAGE_SIZE));
    const safePage = Math.min(page, totalPages);

    const paginatedTracks = useMemo(() => {
        const start = (safePage - 1) * PAGE_SIZE;
        return filteredTracks.slice(start, start + PAGE_SIZE);
    }, [filteredTracks, safePage]);

    const pageNumbers = useMemo(() => getPageNumbers(safePage, totalPages), [safePage, totalPages]);

    const handleSearchChange = (value) => {
        setSearchQuery(value);
        setPage(1);
    };

    const toggleTrack = (trackId) => {
        setSelectedTracks((prev) =>
            prev.includes(trackId)
                ? prev.filter((id) => id !== trackId)
                : [...prev, trackId]
        );
    };

    const handleCreate = async () => {
        if (!title.trim()) {
            showSnack("Введите название плейлиста", "error");
            return;
        }

        let finalCover = cover.trim();
        if (!finalCover && selectedTracks.length > 0) {
            const firstTrack = allTracks.find((t) => t.id === selectedTracks[0]);
            if (firstTrack && firstTrack.coverRaw) {
                finalCover = firstTrack.coverRaw;
            }
        }

        setCreating(true);
        try {
            const res = await api.post("/music/playlists", {
                title: title.trim(),
                description: description.trim(),
                cover: finalCover,
                background: background.trim(),
                isPrivate,
                trackIds: selectedTracks,
            });

            const created = res.data.playlist || {};
            const createdId = created.id ?? created.ID;
            const createdTitle = created.title ?? created.TITLE ?? title;

            showSnack(`Плейлист "${createdTitle}" успешно создан!`, "success");

            setTitle("");
            setDescription("");
            setCover("");
            setBackground("");
            setSelectedTracks([]);

            setTimeout(() => {
                if (createdId) {
                    router.push(`/playlist/${createdId}`);
                } else {
                    router.push("/playlists");
                }
            }, 1200);
        } catch (err) {
            console.error(err);
            showSnack(err.response?.data?.error || "Не удалось создать плейлист", "error");
        } finally {
            setCreating(false);
        }
    };

    if (!isAuthed) {
        return (
            <Box
                sx={{
                    flexGrow: 1,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 2,
                    px: 3,
                    textAlign: "center",
                    color: "#FFFFFF",
                    bgcolor: "#0D0D0E",
                    height: "100%",
                }}
            >
                <Box
                    sx={{
                        width: 110,
                        height: 110,
                        borderRadius: "24px",
                        overflow: "hidden",
                        border: "1px solid rgba(255,255,255,0.15)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        bgcolor: "rgba(255,255,255,0.03)",
                    }}
                >
                    <PlaylistPlayRoundedIcon sx={{ fontSize: 56, color: "rgba(255,255,255,0.5)" }} />
                </Box>
                <Typography variant="h5" sx={{ fontWeight: 800, fontFamily: BENZIN_FONT }}>
                    Требуется вход
                </Typography>
                <Typography sx={{ color: "rgba(255,255,255,0.6)", maxWidth: 400, fontFamily: BENZIN_FONT }}>
                    Чтобы создавать плейлисты, нужно войти в аккаунт.
                </Typography>
                <Button
                    variant="contained"
                    size="large"
                    onClick={() => requestLogin()}
                    sx={{
                        mt: 1,
                        bgcolor: "#FFFFFF",
                        color: "#000000",
                        borderRadius: "100px",
                        px: 4,
                        py: 1.2,
                        fontWeight: 700,
                        textTransform: "none",
                        fontFamily: BENZIN_FONT,
                        "&:hover": { bgcolor: "rgba(255,255,255,0.85)" },
                    }}
                >
                    Войти
                </Button>
            </Box>
        );
    }

    const rangeStart = filteredTracks.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
    const rangeEnd = Math.min(safePage * PAGE_SIZE, filteredTracks.length);

    return (
        <Box
            sx={{
                flexGrow: 1,
                height: "100%",
                width: "100%",
                overflowY: "auto",
                WebkitOverflowScrolling: "touch",
                overscrollBehaviorY: "contain",
                bgcolor: "#0D0D0E",
                color: "#FFFFFF",
                "&::-webkit-scrollbar": { display: "none" },
                scrollbarWidth: "none",
            }}
        >
            <Box
                sx={{
                    maxWidth: 840,
                    mx: "auto",
                    width: "100%",
                    px: { xs: 2, sm: 4, md: 6 },
                    pt: { xs: 2.5, sm: 4 },
                    pb: { xs: "96px", sm: 5 },
                }}
            >
                <Box sx={{ mb: { xs: 2.5, sm: 4 } }}>
                    <Button
                        type="button"
                        onClick={() => router.push("/")}
                        startIcon={<ArrowBackRoundedIcon />}
                        sx={{
                            color: "rgba(255,255,255,0.65)",
                            textTransform: "none",
                            fontSize: "13px",
                            fontWeight: 500,
                            fontFamily: SF_PRO_FONT,
                            px: 0,
                            mb: 1.5,
                            "&:hover": { color: "#FFFFFF", bgcolor: "transparent" },
                        }}
                    >
                        На главную
                    </Button>
                    <Typography
                        variant="h4"
                        sx={{
                            fontWeight: 800,
                            mb: 0.75,
                            fontSize: { xs: "1.5rem", sm: "2.125rem" },
                            fontFamily: BENZIN_FONT,
                        }}
                    >
                        Создать плейлист
                    </Typography>
                    <Typography
                        sx={{
                            color: "rgba(255,255,255,0.6)",
                            fontSize: { xs: "13px", sm: "15px" },
                            fontFamily: BENZIN_FONT,
                        }}
                    >
                        Заполните информацию и выберите треки из каталога.
                    </Typography>
                </Box>

                {/* Карточка метаданных плейлиста */}
                <Box
                    sx={{
                        mb: 3,
                        p: { xs: 2, sm: 3 },
                        borderRadius: { xs: "16px", sm: "20px" },
                        border: "1px solid rgba(255,255,255,0.12)",
                        bgcolor: "rgba(255,255,255,0.02)",
                        display: "flex",
                        flexDirection: "column",
                        gap: { xs: 2, sm: 2.5 },
                    }}
                >
                    <TextField
                        fullWidth
                        label="Название плейлиста *"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Например: Ночной Синтвейв"
                        {...inputStyleProps}
                    />

                    <TextField
                        fullWidth
                        multiline
                        rows={2}
                        label="Описание"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Краткое описание плейлиста (необязательно)"
                        {...inputStyleProps}
                    />

                    <Box sx={{ display: "flex", gap: 2, flexDirection: { xs: "column", sm: "row" } }}>
                        <TextField
                            fullWidth
                            label="URL или путь к обложке"
                            value={cover}
                            onChange={(e) => setCover(e.target.value)}
                            placeholder="Оставьте пустым для авто-обложки"
                            helperText="Опционально: если пусто, возьмётся обложка 1-го трека"
                            {...inputStyleProps}
                        />

                        <TextField
                            fullWidth
                            label="Фоновые обои (Background)"
                            value={background}
                            onChange={(e) => setBackground(e.target.value)}
                            placeholder="Ссылка на фон страницы"
                            helperText="Опционально: отобразится как задний фон плейлиста"
                            {...inputStyleProps}
                        />
                    </Box>

                    <FormControlLabel
                        sx={{ ml: 0, mr: 0, alignItems: "center", gap: 1 }}
                        control={
                            <Switch
                                checked={isPrivate}
                                onChange={(e) => setIsPrivate(e.target.checked)}
                                sx={{
                                    "& .MuiSwitch-switchBase.Mui-checked": { color: "#FFFFFF" },
                                    "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": { bgcolor: "#FFFFFF" },
                                }}
                            />
                        }
                        label={
                            <Box sx={{ display: "flex", flexDirection: "column" }}>
                                <Typography variant="body2" sx={{ fontWeight: 600, fontFamily: BENZIN_FONT, lineHeight: 1.2 }}>
                                    Приватный плейлист
                                </Typography>
                                <Typography variant="caption" sx={{ color: "rgba(255,255,255,0.55)", fontFamily: SF_PRO_FONT, lineHeight: 1.2, mt: 0.25 }}>
                                    Будет виден только вам
                                </Typography>
                            </Box>
                        }
                    />
                </Box>

                {/* Заголовок выбора треков */}
                <Box
                    sx={{
                        mb: 2,
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: { xs: "stretch", sm: "center" },
                        flexDirection: { xs: "column", sm: "row" },
                        gap: 1.5,
                    }}
                >
                    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 2 }}>
                        <Typography variant="subtitle1" sx={{ fontWeight: 600, fontFamily: BENZIN_FONT }}>
                            Все треки ({filteredTracks.length})
                        </Typography>
                        <Typography variant="caption" sx={{ color: "rgba(255,255,255,0.6)", fontFamily: BENZIN_FONT }}>
                            Выбрано: {selectedTracks.length}
                        </Typography>
                    </Box>

                    <TextField
                        size="small"
                        placeholder="Поиск по названию или исполнителю..."
                        value={searchQuery}
                        onChange={(e) => handleSearchChange(e.target.value)}
                        {...inputStyleProps}
                        sx={{
                            ...inputStyleProps.sx,
                            width: { xs: "100%", sm: 290 },
                        }}
                        slotProps={{
                            input: {
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <SearchRoundedIcon sx={{ color: "rgba(255,255,255,0.5)", fontSize: 20 }} />
                                    </InputAdornment>
                                ),
                            },
                        }}
                    />
                </Box>

                {/* Список треков */}
                {loadingTracks ? (
                    <Typography sx={{ textAlign: "center", py: 4, color: "rgba(255,255,255,0.5)", fontFamily: BENZIN_FONT }}>
                        Загрузка каталога треков...
                    </Typography>
                ) : filteredTracks.length === 0 ? (
                    <Box sx={{ p: 4, textAlign: "center", borderRadius: "16px", border: "1px dashed rgba(255,255,255,0.15)", bgcolor: "rgba(255,255,255,0.01)" }}>
                        <Typography sx={{ mb: 1, color: "rgba(255,255,255,0.7)", fontFamily: BENZIN_FONT }}>
                            Треки не найдены
                        </Typography>
                        <Typography variant="body2" sx={{ color: "rgba(255,255,255,0.4)", fontFamily: BENZIN_FONT }}>
                            Попробуйте изменить поисковый запрос
                        </Typography>
                    </Box>
                ) : (
                    <>
                        <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                            {paginatedTracks.map((track) => {
                                const isSelected = selectedTracks.includes(track.id);
                                return (
                                    <Box
                                        key={track.id}
                                        onClick={() => toggleTrack(track.id)}
                                        sx={{
                                            display: "flex",
                                            alignItems: "center",
                                            gap: { xs: 1.5, sm: 2 },
                                            p: { xs: 1.25, sm: 1.5 },
                                            borderRadius: "12px",
                                            cursor: "pointer",
                                            border: `1px solid ${isSelected ? "#FFFFFF" : "rgba(255,255,255,0.08)"}`,
                                            bgcolor: isSelected ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.02)",
                                            transition: "all 0.15s ease",
                                            WebkitTapHighlightColor: "transparent",
                                            "&:hover": { bgcolor: "rgba(255,255,255,0.06)" },
                                        }}
                                    >
                                        <Box
                                            sx={{
                                                width: 22,
                                                height: 22,
                                                borderRadius: "50%",
                                                border: `2px solid ${isSelected ? "#FFFFFF" : "rgba(255,255,255,0.4)"}`,
                                                bgcolor: isSelected ? "#FFFFFF" : "transparent",
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                flexShrink: 0,
                                            }}
                                        >
                                            {isSelected && <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: "#000000" }} />}
                                        </Box>

                                        <Box
                                            component="img"
                                            src={track.coverUrl || "/5.png"}
                                            alt=""
                                            onError={(e) => {
                                                e.target.onerror = null;
                                                e.target.src = "/5.png";
                                            }}
                                            sx={{ width: 44, height: 44, borderRadius: "8px", objectFit: "cover", flexShrink: 0, bgcolor: "#1E1E1E" }}
                                        />

                                        <Box sx={{ flex: 1, minWidth: 0 }}>
                                            <Typography
                                                noWrap
                                                className="sf-pro"
                                                sx={{
                                                    color: "#FFFFFF",
                                                    fontSize: { xs: "14px", sm: "15px" },
                                                    fontWeight: isSelected ? 600 : 500,
                                                    fontFamily: SF_PRO_FONT,
                                                    lineHeight: 1.3,
                                                }}
                                            >
                                                {track.title}
                                            </Typography>
                                            <Typography
                                                noWrap
                                                className="sf-pro"
                                                sx={{
                                                    color: "rgba(255,255,255,0.55)",
                                                    fontSize: { xs: "12.5px", sm: "13px" },
                                                    fontFamily: SF_PRO_FONT,
                                                    lineHeight: 1.3,
                                                }}
                                            >
                                                {track.author}
                                            </Typography>
                                        </Box>

                                        {isSelected && (
                                            <Chip
                                                label={`#${selectedTracks.indexOf(track.id) + 1}`}
                                                size="small"
                                                variant="outlined"
                                                sx={{
                                                    fontSize: "11px",
                                                    height: 22,
                                                    borderColor: "#FFFFFF",
                                                    color: "#FFFFFF",
                                                    fontFamily: SF_PRO_FONT,
                                                    fontWeight: 600,
                                                }}
                                            />
                                        )}
                                    </Box>
                                );
                            })}
                        </Box>

                        {/* Пагинация */}
                        {totalPages > 1 && (
                            <Box
                                sx={{
                                    mt: 2.5,
                                    display: "flex",
                                    flexDirection: { xs: "column", sm: "row" },
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                    gap: 1.5,
                                }}
                            >
                                <Typography
                                    variant="caption"
                                    sx={{ color: "rgba(255,255,255,0.5)", fontFamily: SF_PRO_FONT }}
                                >
                                    Показаны {rangeStart}–{rangeEnd} из {filteredTracks.length}
                                </Typography>

                                <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, flexWrap: "wrap", justifyContent: "center" }}>
                                    <Button
                                        size="small"
                                        variant="outlined"
                                        disabled={safePage <= 1}
                                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                                        sx={{
                                            minWidth: 36,
                                            height: 34,
                                            px: 1.5,
                                            borderRadius: "10px",
                                            borderColor: "rgba(255,255,255,0.2)",
                                            color: "#FFFFFF",
                                            textTransform: "none",
                                            fontFamily: BENZIN_FONT,
                                            fontSize: "12px",
                                            "&.Mui-disabled": { borderColor: "rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.3)" },
                                        }}
                                    >
                                        Назад
                                    </Button>

                                    {pageNumbers.map((item, idx) =>
                                        item === "..." ? (
                                            <Typography
                                                key={`dots-${idx}`}
                                                sx={{ px: 0.75, color: "rgba(255,255,255,0.45)", fontFamily: SF_PRO_FONT }}
                                            >
                                                …
                                            </Typography>
                                        ) : (
                                            <Button
                                                key={item}
                                                size="small"
                                                variant={item === safePage ? "contained" : "outlined"}
                                                onClick={() => setPage(item)}
                                                sx={{
                                                    minWidth: 34,
                                                    height: 34,
                                                    px: 1,
                                                    borderRadius: "10px",
                                                    fontFamily: SF_PRO_FONT,
                                                    fontWeight: 600,
                                                    fontSize: "13px",
                                                    bgcolor: item === safePage ? "#FFFFFF" : "transparent",
                                                    color: item === safePage ? "#000000" : "#FFFFFF",
                                                    borderColor: item === safePage ? "#FFFFFF" : "rgba(255,255,255,0.18)",
                                                    "&:hover": {
                                                        bgcolor: item === safePage ? "rgba(255,255,255,0.88)" : "rgba(255,255,255,0.08)",
                                                        borderColor: "#FFFFFF",
                                                    },
                                                }}
                                            >
                                                {item}
                                            </Button>
                                        )
                                    )}

                                    <Button
                                        size="small"
                                        variant="outlined"
                                        disabled={safePage >= totalPages}
                                        onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                        sx={{
                                            minWidth: 36,
                                            height: 34,
                                            px: 1.5,
                                            borderRadius: "10px",
                                            borderColor: "rgba(255,255,255,0.2)",
                                            color: "#FFFFFF",
                                            textTransform: "none",
                                            fontFamily: BENZIN_FONT,
                                            fontSize: "12px",
                                            "&.Mui-disabled": { borderColor: "rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.3)" },
                                        }}
                                    >
                                        Дальше
                                    </Button>
                                </Box>
                            </Box>
                        )}
                    </>
                )}

                <Divider sx={{ my: 3, borderColor: "rgba(255,255,255,0.12)" }} />

                {/* Нижняя панель действий */}
                <Box
                    sx={{
                        display: "flex",
                        gap: 1.5,
                        flexDirection: { xs: "column-reverse", sm: "row" },
                        justifyContent: "flex-end",
                    }}
                >
                    <Button
                        variant="outlined"
                        onClick={() => router.back()}
                        sx={{
                            color: "#FFFFFF",
                            borderColor: "rgba(255,255,255,0.3)",
                            borderRadius: "100px",
                            px: 3,
                            py: 1.15,
                            textTransform: "none",
                            fontFamily: BENZIN_FONT,
                            fontWeight: 600,
                            width: { xs: "100%", sm: "auto" },
                            "&:hover": { borderColor: "#FFFFFF", bgcolor: "rgba(255,255,255,0.08)" },
                        }}
                    >
                        Отмена
                    </Button>
                    <Button
                        variant="contained"
                        size="large"
                        onClick={handleCreate}
                        disabled={creating || !title.trim()}
                        startIcon={<AddRoundedIcon />}
                        sx={{
                            bgcolor: "#FFFFFF",
                            color: "#000000",
                            borderRadius: "100px",
                            px: 4,
                            py: 1.15,
                            fontWeight: 700,
                            textTransform: "none",
                            fontFamily: BENZIN_FONT,
                            width: { xs: "100%", sm: "auto" },
                            minWidth: { sm: 200 },
                            "&:hover": { bgcolor: "rgba(255,255,255,0.85)" },
                            "&.Mui-disabled": { bgcolor: "rgba(255,255,255,0.2)", color: "rgba(255,255,255,0.4)" },
                        }}
                    >
                        {creating ? "Создание..." : "Создать плейлист"}
                    </Button>
                </Box>
            </Box>

            <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={closeSnack} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
                <Alert onClose={closeSnack} severity={snackbar.severity} sx={{ width: "100%", minWidth: 300, borderRadius: "12px", fontFamily: BENZIN_FONT }}>
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Box>
    );
}
