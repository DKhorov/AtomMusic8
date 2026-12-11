"use client";
import { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import TrackColumnsGrid from '../TrackColumnsGrid';
import SectionPagination, { ExpandSectionButton } from '../SectionPagination';
import { useMusic } from '../../context/MusicContext';
import { useSettings } from '../../context/SettingsContext';

const PAGE_SIZE = 12;

export default function RecentTracksSection({ title = "Недавно слушали" }) {
    const { recentlyPlayed, playTrackNow, addToQueue, clearHistory } = useMusic();
    const settings = useSettings();
    const [expanded, setExpanded] = useState(false);
    const [page, setPage] = useState(1);

    if (!recentlyPlayed || recentlyPlayed.length === 0) return null;

    const totalPages = Math.max(1, Math.ceil(recentlyPlayed.length / PAGE_SIZE));
    const safePage = Math.min(page, totalPages);
    const renderedTracks = expanded
        ? recentlyPlayed.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)
        : recentlyPlayed;

    return (
        <Box sx={{ mb: { xs: 2.5, sm: 4 }, px: { xs: 3.5, sm: 4 } }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: { xs: 1.25, sm: 2 }, flexWrap: 'nowrap' }}>
                <Typography noWrap sx={{ color: '#a0a0a0', fontSize: { xs: '13px', sm: '14px' }, fontWeight: { xs: 600, sm: 400 }, minWidth: 0 }}>
                    {title}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {recentlyPlayed.length > 3 && (
                        <ExpandSectionButton
                            expanded={expanded}
                            count={recentlyPlayed.length}
                            onToggle={() => {
                                setExpanded((prev) => !prev);
                                setPage(1);
                            }}
                        />
                    )}
                    <Button
                        type="button"
                        size="small"
                        onClick={clearHistory}
                        sx={{
                            color: '#71717a',
                            textTransform: 'none',
                            fontSize: '12px',
                            minWidth: 0,
                            px: 1,
                            '&:hover': { color: '#fff', bgcolor: 'rgba(255,255,255,0.06)' },
                        }}
                    >
                        Очистить
                    </Button>
                </Box>
            </Box>

            <TrackColumnsGrid
                tracks={renderedTracks}
                expanded={expanded}
                keyPrefix="recent"
                onPlay={playTrackNow}
                onAddToQueue={settings.queue !== false ? addToQueue : undefined}
            />

            {expanded && (
                <SectionPagination
                    page={safePage}
                    totalPages={totalPages}
                    totalItems={recentlyPlayed.length}
                    pageSize={PAGE_SIZE}
                    onPageChange={setPage}
                />
            )}
        </Box>
    );
}
