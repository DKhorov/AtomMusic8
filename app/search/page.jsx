"use client";
import { useRouter } from "next/navigation";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import { ArrowBackRoundedIcon } from "../components/icons";
import TrackSearchBar from "../components/TrackSearchBar";

export default function SearchPage() {
    const router = useRouter();

    return (
        <Box
            sx={{
                flexGrow: 1,
                overflowY: "auto",
                display: "flex",
                flexDirection: "column",
                pt: { xs: "calc(12px + env(safe-area-inset-top, 0px))", sm: 4 },
                pb: 4,
                WebkitOverflowScrolling: "touch",
                "&::-webkit-scrollbar": { display: "none" },
            }}
        >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, px: { xs: 1.5, sm: 3.5 }, mb: 2 }}>
                <IconButton
                    onClick={() => router.push("/")}
                    sx={{ color: "#a0a0a0", "&:hover": { color: "#fff", bgcolor: "rgba(255,255,255,0.06)" } }}
                >
                    <ArrowBackRoundedIcon />
                </IconButton>
                <Box>
                    <Typography sx={{ color: "#fff", fontSize: { xs: "18px", sm: "22px" }, fontWeight: 700, lineHeight: 1.2 }}>
                        Поиск по медиатеке
                    </Typography>
                    <Typography sx={{ color: "rgba(255,255,255,0.5)", fontSize: "11.5px" }}>
                        Треки, загруженные пользователями
                    </Typography>
                </Box>
            </Box>

            <TrackSearchBar autoFocus />
        </Box>
    );
}
