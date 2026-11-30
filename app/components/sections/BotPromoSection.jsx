"use client";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import { ChevronRightRoundedIcon } from "../icons";

const GENRES = [
    "Хип-хоп",
    "Фонк",
    "Электроника",
    "Техно",
    "Инди",
    "Рок",
    "Поп",
    "Дрилл",
    "R&B",
    "Лоу-фай",
    "Синтвейв",
    "Хаус",
];

function openExternalLink(url) {
    if (typeof window === "undefined") return;
    const tg = window.Telegram?.WebApp;
    if (tg?.openTelegramLink && url.startsWith("https://t.me/")) {
        tg.openTelegramLink(url);
        return;
    }
    window.open(url, "_blank", "noopener,noreferrer");
}

export default function BotPromoSection() {
    return (
        <Box sx={{ mt: { xs: 2, sm: 4 }, mb: { xs: 3, sm: 5 }, px: { xs: 2, sm: 4 } }}>
            {/* Главный блок лендинга бота из muslending */}
            <Box
                sx={{
                    position: "relative",
                    overflow: "hidden",
                    borderRadius: { xs: "16px", sm: "20px" },
                    border: "1px solid rgba(255,255,255,0.08)",
                    bgcolor: "#111113",
                    p: { xs: 2.5, sm: 4, md: 5 },
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", md: "1.2fr 0.8fr" },
                    gap: { xs: 3, md: 4 },
                    alignItems: "center",
                }}
            >
                <Box sx={{ minWidth: 0 }}>
                    <Typography
                        sx={{
                            color: "rgba(255,255,255,0.45)",
                            fontSize: "11px",
                            fontWeight: 700,
                            letterSpacing: "0.1em",
                            textTransform: "uppercase",
                            mb: 1,
                        }}
                    >
                        Telegram-бот · @atomusic_bot
                    </Typography>

                    <Typography
                        sx={{
                            color: "#fff",
                            fontSize: { xs: "21px", sm: "28px", md: "32px" },
                            fontWeight: 800,
                            lineHeight: 1.15,
                            letterSpacing: "-0.02em",
                            mb: 1.25,
                        }}
                    >
                        Удобный Telegram-бот для поиска и сохранения песен
                    </Typography>

                    <Typography
                        sx={{
                            color: "rgba(255,255,255,0.68)",
                            fontSize: { xs: "12.5px", sm: "14px" },
                            lineHeight: 1.55,
                            mb: 2,
                            maxWidth: 560,
                        }}
                    >
                        Откройте поиск по пользовательской медиатеке и открытым аудиопотокам прямо в Telegram — без подписок, рекламы и лишних приложений. Бот находит загруженные пользователями записи по названию, автору или строке.
                    </Typography>

                    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75, mb: 2.5 }}>
                        {GENRES.map((genre) => (
                            <Box
                                key={genre}
                                sx={{
                                    px: 1.2,
                                    py: 0.4,
                                    borderRadius: "999px",
                                    bgcolor: "rgba(255,255,255,0.06)",
                                    border: "1px solid rgba(255,255,255,0.08)",
                                    color: "rgba(255,255,255,0.78)",
                                    fontSize: "11.5px",
                                    fontWeight: 500,
                                }}
                            >
                                {genre}
                            </Box>
                        ))}
                    </Box>

                    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.25 }}>
                        <Button
                            variant="contained"
                            onClick={() => openExternalLink("https://t.me/atomusic_bot")}
                            endIcon={<ChevronRightRoundedIcon sx={{ fontSize: 16 }} />}
                            sx={{
                                bgcolor: "#fff",
                                color: "#0a0a0a",
                                fontWeight: 700,
                                fontSize: { xs: "13.5px", sm: "14px" },
                                borderRadius: "999px",
                                px: 2.75,
                                py: 1.1,
                                textTransform: "none",
                                width: { xs: "100%", sm: "auto" },
                                "&:hover": { bgcolor: "rgba(255,255,255,0.88)" },
                            }}
                        >
                            Открыть @atomusic_bot
                        </Button>

                        <Button
                            variant="outlined"
                            onClick={() => openExternalLink("https://t.me/atomrouter")}
                            sx={{
                                borderColor: "rgba(255,255,255,0.2)",
                                color: "#fff",
                                fontWeight: 600,
                                fontSize: { xs: "13px", sm: "14px" },
                                borderRadius: "999px",
                                px: 2.5,
                                py: 1.1,
                                textTransform: "none",
                                width: { xs: "100%", sm: "auto" },
                                "&:hover": { borderColor: "#fff", bgcolor: "rgba(255,255,255,0.05)" },
                            }}
                        >
                            Новости @atomrouter
                        </Button>
                    </Box>
                </Box>

                {/* Превью интерфейса бота */}
                <Box
                    sx={{
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        gap: 1.5,
                    }}
                >
                    <Box
                        sx={{
                            width: { xs: "140px", sm: "165px" },
                            borderRadius: "20px",
                            overflow: "hidden",
                            border: "1px solid rgba(255,255,255,0.14)",
                            boxShadow: "0 20px 50px rgba(0,0,0,0.6)",
                            bgcolor: "#000",
                            transform: "rotate(-2deg)",
                        }}
                    >
                        <Box
                            component="img"
                            src="/bot-promo/bot-search.png"
                            alt="Поиск песен в Telegram-боте @atomusic_bot"
                            loading="lazy"
                            sx={{ width: "100%", height: "auto", display: "block" }}
                        />
                    </Box>
                    <Box
                        sx={{
                            width: { xs: "140px", sm: "165px" },
                            borderRadius: "20px",
                            overflow: "hidden",
                            border: "1px solid rgba(255,255,255,0.14)",
                            boxShadow: "0 20px 50px rgba(0,0,0,0.6)",
                            bgcolor: "#000",
                            transform: "translateY(14px) rotate(2deg)",
                        }}
                    >
                        <Box
                            component="img"
                            src="/bot-promo/bot-quality.png"
                            alt="Сохранение музыки в высоком качестве"
                            loading="lazy"
                            sx={{ width: "100%", height: "auto", display: "block" }}
                        />
                    </Box>
                </Box>
            </Box>

            {/* Баннер @atomusic_bot как на лендинге */}
            <Box
                onClick={() => openExternalLink("https://t.me/atomusic_bot")}
                sx={{
                    mt: 2,
                    borderRadius: { xs: "16px", sm: "20px" },
                    border: "1px solid rgba(255,255,255,0.08)",
                    bgcolor: "#0b0b0d",
                    py: { xs: 3, sm: 4 },
                    px: 2,
                    textAlign: "center",
                    cursor: "pointer",
                    transition: "border-color 0.2s, transform 0.2s",
                    "&:hover": {
                        borderColor: "rgba(255,255,255,0.22)",
                        transform: "translateY(-1px)",
                    },
                }}
            >
                <Typography sx={{ color: "rgba(255,255,255,0.48)", fontSize: "11px", letterSpacing: "0.16em", textTransform: "uppercase", mb: 0.75 }}>
                    Наш Telegram-бот
                </Typography>
                <Typography
                    sx={{
                        color: "#fff",
                        fontSize: { xs: "24px", sm: "36px" },
                        fontWeight: 700,
                        letterSpacing: "-0.03em",
                        lineHeight: 1.1,
                        mb: 0.75,
                    }}
                >
                    @atomusic_bot
                </Typography>
                <Typography sx={{ color: "rgba(255,255,255,0.65)", fontSize: "13px" }}>
                    Открыть бота в Telegram →
                </Typography>
            </Box>
        </Box>
    );
}
