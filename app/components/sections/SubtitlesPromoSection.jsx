"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import { useSettings } from "../../context/SettingsContext";

const SF_ROUNDED = "var(--font-sf-rounded), ui-rounded, 'SF Pro Rounded', -apple-system, sans-serif";

const DEMO_LINES = [
    { time: 0, text: "Я встретил её по пути в Чикаго" },
    { time: 0.65, text: "Где она была совсем одна" },
    { time: 1.3, text: "Она улыбнулась и посмотрела на меня" },
];

const LOOP_DURATION = 1.95;

export default function SubtitlesPromoSection() {
    const router = useRouter();
    const settings = useSettings();
    const reduceMotion = settings?.reduceMotion === true;
    const [activeLineIdx, setActiveLineIdx] = useState(1);

    useEffect(() => {
        if (reduceMotion) return;
        const start = performance.now();
        const id = setInterval(() => {
            const elapsed = ((performance.now() - start) / 1000) % LOOP_DURATION;
            let idx = 0;
            for (let i = 0; i < DEMO_LINES.length; i++) {
                if (elapsed >= DEMO_LINES[i].time) idx = i;
            }
            setActiveLineIdx((prev) => (prev === idx ? prev : idx));
        }, 40);
        return () => clearInterval(id);
    }, [reduceMotion]);

    return (
        <Box sx={{ mt: { xs: 2, sm: 4 }, mb: { xs: 2, sm: 3 }, px: { xs: 2, sm: 4 } }}>
            <Box
                sx={{
                    borderRadius: { xs: "16px", sm: "20px" },
                    border: "1px solid rgba(255,255,255,0.08)",
                    bgcolor: "#111113",
                    p: { xs: 2.5, sm: 4, md: 5 },
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", md: "1.05fr 0.95fr" },
                    gap: { xs: 3, md: 5 },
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
                        Субтитры
                    </Typography>

                    <Typography
                        sx={{
                            color: "#fff",
                            fontSize: { xs: "20px", sm: "26px", md: "30px" },
                            fontWeight: 700,
                            lineHeight: 1.2,
                            mb: 1.25,
                        }}
                    >
                        Пой в такт с музыкой
                    </Typography>

                    <Typography
                        sx={{
                            color: "rgba(255,255,255,0.6)",
                            fontSize: { xs: "12.5px", sm: "14px" },
                            lineHeight: 1.6,
                            mb: 2.5,
                            maxWidth: 480,
                        }}
                    >
                        Синхронизированные субтитры в реальном времени работают прямо в плеере и ленте.
                    </Typography>

                    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.25 }}>
                        <Button
                            variant="contained"
                            onClick={() => {
                                const el = document.getElementById("subtitles-section");
                                if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
                            }}
                            sx={{
                                bgcolor: "#fff",
                                color: "#0a0a0a",
                                fontWeight: 700,
                                fontSize: { xs: "12.5px", sm: "13.5px" },
                                borderRadius: "999px",
                                px: 2.5,
                                py: 1,
                                textTransform: "none",
                                width: { xs: "100%", sm: "auto" },
                                "&:hover": { bgcolor: "rgba(255,255,255,0.88)" },
                            }}
                        >
                            Треки с субтитрами
                        </Button>

                        <Button
                            variant="outlined"
                            onClick={() => router.push("/feed")}
                            sx={{
                                borderColor: "rgba(255,255,255,0.2)",
                                color: "#fff",
                                fontWeight: 500,
                                fontSize: { xs: "12.5px", sm: "13.5px" },
                                borderRadius: "999px",
                                px: 2.5,
                                py: 1,
                                textTransform: "none",
                                width: { xs: "100%", sm: "auto" },
                                "&:hover": { borderColor: "#fff", bgcolor: "rgba(255,255,255,0.06)" },
                            }}
                        >
                            Открыть Поток
                        </Button>
                    </Box>
                </Box>

                {/* Построчные субтитры без пословной подсветки и отдельных окон */}
                <Box
                    className="sf-pro"
                    aria-hidden="true"
                    sx={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 1.6,
                        py: { xs: 1, sm: 2 },
                        userSelect: "none",
                    }}
                >
                    {DEMO_LINES.map((line, lIdx) => {
                        const isActiveLine = lIdx === activeLineIdx;
                        return (
                            <Typography
                                key={line.time}
                                className="sf-pro"
                                sx={{
                                    fontFamily: SF_ROUNDED,
                                    fontSize: isActiveLine
                                        ? { xs: "19px", sm: "24px" }
                                        : { xs: "15px", sm: "18px" },
                                    fontWeight: 700,
                                    lineHeight: 1.25,
                                    color: isActiveLine ? "#ffffff" : "rgba(255,255,255,0.32)",
                                    transform: isActiveLine ? "scale(1)" : "scale(0.96)",
                                    transformOrigin: "left center",
                                    transition: "color 0.08s ease, transform 0.08s ease, font-size 0.08s ease",
                                }}
                            >
                                {line.text}
                            </Typography>
                        );
                    })}
                </Box>
            </Box>
        </Box>
    );
}
