"use client";
import { useRouter } from "next/navigation";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import { ArrowBackRoundedIcon } from "../components/icons";
import TrackSearchBar from "../components/TrackSearchBar";
import PageLogo from "../components/PageLogo";

export default function SearchPage() {
    const router = useRouter();

    return (
        <Box
            sx={{
                flexGrow: 1,
                overflowY: "auto",
                display: "flex",
                flexDirection: "column",
                pt: { xs: "calc(28px + env(safe-area-inset-top, 0px))", sm: 4 },
                pb: 4,
                WebkitOverflowScrolling: "touch",
                "&::-webkit-scrollbar": { display: "none" },
            }}
        >
            <Box sx={{ px: { xs: 3.5, sm: 4 } }}>
                <PageLogo mb={2} />
            </Box>
            <Box sx={{ px: { xs: 3.5, sm: 4 }, mb: 2 }}>
                <Typography sx={{ color: "#fff", fontSize: { xs: "20px", sm: "24px" }, fontWeight: 700, lineHeight: 1.2 }}>
                    Поиск по медиатеке
                </Typography>
                <Typography sx={{ color: "rgba(255,255,255,0.5)", fontSize: "12px", mt: 0.4 }}>
                    Треки, загруженные пользователями
                </Typography>
            </Box>

            <TrackSearchBar autoFocus />
        </Box>
    );
}
