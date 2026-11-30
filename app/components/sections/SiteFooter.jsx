"use client";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

function openUrl(url) {
    if (typeof window === "undefined") return;
    const tg = window.Telegram?.WebApp;
    if (tg?.openTelegramLink && url.startsWith("https://t.me/")) {
        tg.openTelegramLink(url);
        return;
    }
    window.open(url, "_blank", "noopener,noreferrer");
}

const CONTACTS = [
    {
        label: "Канал проекта и новости",
        value: "@atomrouter",
        note: "Новости и обновления проекта",
        href: "https://t.me/atomrouter",
    },
    {
        label: "Поддержка",
        value: "@atomglide",
        note: "На связи 24/7",
        href: "https://t.me/atomglide",
    },
    {
        label: "Электронная почта",
        value: "atomglide@outlook.com",
        note: "Напишите нам по любому вопросу",
        href: "mailto:atomglide@outlook.com",
    },
];

export default function SiteFooter() {
    return (
        <Box
            component="footer"
            sx={{
                mt: 2,
                pt: { xs: 3.5, sm: 5 },
                pb: { xs: 4, sm: 5 },
                px: { xs: 2, sm: 4 },
                borderTop: "1px solid rgba(255,255,255,0.08)",
                bgcolor: "#08080a",
            }}
        >
            <Box
                sx={{
                    display: "flex",
                    flexWrap: "wrap",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 2.5,
                    mb: 3,
                }}
            >
                <Box sx={{ fontSize: "13.5px", lineHeight: 1.6, color: "rgba(255,255,255,0.8)" }}>
                    <Box>
                        <Box component="strong" sx={{ fontStyle: "italic", color: "#fff" }}>
                            AtomGlide Laboratory, LLC.
                        </Box>{" "}
                        2023–2026
                    </Box>
                    <Box
                        component="a"
                        href="mailto:atomglide@outlook.com"
                        sx={{ display: "block", color: "rgba(255,255,255,0.75)", fontStyle: "italic", "&:hover": { color: "#fff", textDecoration: "underline" } }}
                    >
                        atomglide@outlook.com
                    </Box>
                    <Box sx={{ fontStyle: "italic", color: "rgba(255,255,255,0.65)" }}>
                        220004 Minsk, Belarus
                    </Box>
                    <Box
                        component="a"
                        href="https://atomglide.com"
                        target="_blank"
                        rel="noopener noreferrer"
                        sx={{ display: "block", color: "rgba(255,255,255,0.75)", fontStyle: "italic", "&:hover": { color: "#fff", textDecoration: "underline" } }}
                    >
                        https://atomglide.com
                    </Box>
                </Box>

                <Box sx={{ fontSize: "13px", lineHeight: 1.6, color: "rgba(255,255,255,0.75)" }}>
                    <Box>
                        <strong style={{ color: "#fff" }}>Основатель, CEO:</strong> Dmitry
                    </Box>
                    <Box>
                        <strong style={{ color: "#fff" }}>Дизайнер:</strong> Dmitry
                    </Box>
                </Box>

                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <Box
                        component="img"
                        src="https://music.atomglide.com/7.png"
                        alt="AtomGlide Music"
                        sx={{ height: 34, width: "auto", display: "block", objectFit: "contain" }}
                    />
                    <Typography
                        sx={{
                            fontFamily: "'Times New Roman', Times, Georgia, serif",
                            fontSize: { xs: "1.6rem", sm: "2rem" },
                            color: "#e2a39c",
                            lineHeight: 1,
                        }}
                    >
                        Marco &amp; Yves
                    </Typography>
                </Box>
            </Box>

            <Box
                sx={{
                    p: { xs: 1.75, sm: 2.25 },
                    borderRadius: "12px",
                    bgcolor: "rgba(255,255,255,0.03)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    mb: 3,
                }}
            >
                <Typography sx={{ fontSize: "11.5px", fontWeight: 700, letterSpacing: "0.05em", textTransform: "uppercase", color: "rgba(255,255,255,0.85)", mb: 0.75 }}>
                    Пользовательская медиатека и DMCA
                </Typography>
                <Typography sx={{ fontSize: "12px", lineHeight: 1.6, color: "rgba(255,255,255,0.55)" }}>
                    Сервис представляет собой пользовательскую медиатеку (UGC): аудиоматериалы загружаются непосредственно пользователями или индексируются из открытых источников. Мы не заявляем прав на сторонние фонограммы и уважаемо относимся к правообладателям и лейблам — направьте обращение на{" "}
                    <Box component="a" href="mailto:atomglide@outlook.com" sx={{ color: "#fff", textDecoration: "underline" }}>
                        atomglide@outlook.com
                    </Box>{" "}
                    для оперативного удаления спорных материалов.
                </Typography>
            </Box>

            <Box
                sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", sm: "repeat(3, minmax(0, 1fr))" },
                    gap: 1.25,
                    mb: 3,
                }}
            >
                {CONTACTS.map((c) => (
                    <Box
                        key={c.value}
                        onClick={() => openUrl(c.href)}
                        sx={{
                            p: 1.75,
                            borderRadius: "14px",
                            border: "1px solid rgba(255,255,255,0.09)",
                            bgcolor: "rgba(255,255,255,0.03)",
                            cursor: "pointer",
                            transition: "background-color 0.2s, border-color 0.2s",
                            "&:hover": {
                                bgcolor: "rgba(255,255,255,0.06)",
                                borderColor: "rgba(255,255,255,0.2)",
                            },
                        }}
                    >
                        <Typography sx={{ color: "rgba(255,255,255,0.48)", fontSize: "11.5px", mb: 0.4 }}>
                            {c.label}
                        </Typography>
                        <Typography sx={{ color: "#fff", fontSize: "14px", fontWeight: 700, mb: 0.25, overflowWrap: "anywhere" }}>
                            {c.value}
                        </Typography>
                        <Typography sx={{ color: "rgba(255,255,255,0.5)", fontSize: "12px" }}>
                            {c.note}
                        </Typography>
                    </Box>
                ))}
            </Box>

            <Box sx={{ height: "1px", bgcolor: "rgba(255,255,255,0.08)", mb: 2 }} />

            <Typography sx={{ color: "rgba(255,255,255,0.4)", fontSize: "12px", textAlign: { xs: "center", sm: "left" } }}>
                © 2023–2026 AtomGlide Labs LLC. Все права защищены.
            </Typography>
        </Box>
    );
}
