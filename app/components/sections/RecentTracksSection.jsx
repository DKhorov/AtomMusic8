"use client";
import { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import Button from '@mui/material/Button';
import { PlayArrowRoundedIcon, AddRoundedIcon } from '../icons';
import TrackCover from '../TrackCover';
import ScrollRow from '../ScrollRow';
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

    const renderCard = (track) => (
        <Box
            key={`recent-${track.id}`}
            onClick={() => playTrackNow(track)}
            sx={{
                width: expanded ? '100%' : { xs: '34vw', sm: '180px' },
                maxWidth: expanded ? '100%' : { xs: '150px', sm: '180px' },
                minWidth: 0,
                flexShrink: 0,
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                borderRadius: { xs: '8px', sm: '4px' },
                overflow: 'hidden',
                cursor: 'pointer',
                transition: 'transform 0.2s',
                '&:hover': { transform: 'scale(1.02)' },
                '&:hover .cover-overlay': { opacity: 1 },
            }}
        >
            <Box
                sx={{
                    position: 'relative',
                    width: '100%',
                    aspectRatio: '1 / 1',
                    bgcolor: '#262626',
                    overflow: 'hidden',
                }}
            >
                <TrackCover src={track.cover} alt={track.title} sizes="180px" />

                <Box
                    className="cover-overlay"
                    sx={{
                        position: 'absolute',
                        inset: 0,
                        bgcolor: 'rgba(0,0,0,0.5)',
                        opacity: 0,
                        transition: 'opacity 0.2s',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}
                >
                    <IconButton
                        onClick={(e) => { e.stopPropagation(); playTrackNow(track); }}
                        sx={{ color: 'white', bgcolor: 'rgba(255,255,255,0.2)', '&:hover': { bgcolor: 'rgba(255,255,255,0.4)' } }}
                    >
                        <PlayArrowRoundedIcon sx={{ fontSize: 32 }} />
                    </IconButton>

                    {settings.queue !== false && (
                        <IconButton
                            onClick={(e) => { e.stopPropagation(); addToQueue(track); }}
                            sx={{ position: 'absolute', top: 4, right: 4, color: 'white', bgcolor: 'rgba(0,0,0,0.4)', p: 0.5, '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' } }}
                        >
                            <AddRoundedIcon sx={{ fontSize: 18 }} />
                        </IconButton>
                    )}
                </Box>
            </Box>

            <Box className="sf-pro" sx={{ p: { xs: 1, sm: 1.5 }, width: '100%', boxSizing: 'border-box' }}>
                <Typography className="sf-pro" sx={{ fontFamily: "var(--font-sf-rounded)", color: 'white', fontSize: { xs: '13px', sm: '14.5px' }, textAlign: 'center', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {track.title}
                </Typography>
                <Typography className="sf-pro" sx={{ fontFamily: "var(--font-sf-rounded)", color: '#939393', fontSize: { xs: '11.5px', sm: '12.5px' }, whiteSpace: 'nowrap', textAlign: 'center', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {track.author}
                </Typography>
            </Box>
        </Box>
    );

    return (
        <Box sx={{ mb: { xs: 2.5, sm: 4 }, px: { xs: 3.5, sm: 4 } }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: { xs: 1.25, sm: 2 }, flexWrap: 'nowrap' }}>
                <Typography noWrap sx={{ color: '#a0a0a0', fontSize: { xs: '13px', sm: '14px' }, fontWeight: { xs: 600, sm: 400 }, minWidth: 0 }}>
                    {title}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {recentlyPlayed.length > 2 && (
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

            {expanded ? (
                <>
                    <Box
                        sx={{
                            display: 'grid',
                            gridTemplateColumns: {
                                xs: 'repeat(3, minmax(0, 1fr))',
                                sm: 'repeat(auto-fill, minmax(150px, 1fr))',
                            },
                            gap: { xs: 1.25, sm: 2 },
                        }}
                    >
                        {renderedTracks.map(renderCard)}
                    </Box>
                    <SectionPagination
                        page={safePage}
                        totalPages={totalPages}
                        totalItems={recentlyPlayed.length}
                        pageSize={PAGE_SIZE}
                        onPageChange={setPage}
                    />
                </>
            ) : (
                <ScrollRow gap={{ xs: 1.25, sm: 2 }}>
                    {recentlyPlayed.map(renderCard)}
                </ScrollRow>
            )}
        </Box>
    );
}
