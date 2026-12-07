"use client";
import { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import { PlayArrowRoundedIcon } from '../icons';
import TrackCover from '../TrackCover';
import QueueClearDialog from '../QueueClearDialog';
import ScrollRow from '../ScrollRow';
import SectionPagination, { ExpandSectionButton } from '../SectionPagination';
import { useMusic } from '../../context/MusicContext';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';
import { getLyricsForTitle } from '../../lib/lyricsRegistry';

export default function SubtitlesSection({ title }) {
    const { tracks, queue, playTrackNow, addToQueue } = useMusic();
    const { isAuthed, requestLogin } = useAuth();
    const settings = useSettings();
    const [pendingTrack, setPendingTrack] = useState(null);
    const [expanded, setExpanded] = useState(false);
    const [page, setPage] = useState(1);
    const PAGE_SIZE = 12;

    const subtitleTracks = tracks.filter((t) => {
        if (Array.isArray(t.lyrics) && t.lyrics.length > 0) return true;
        return Boolean(getLyricsForTitle(t.title));
    });

    const totalPages = Math.max(1, Math.ceil(subtitleTracks.length / PAGE_SIZE));
    const safePage = Math.min(page, totalPages);
    const renderedTracks = expanded
        ? subtitleTracks.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)
        : subtitleTracks;

    const handlePlayNow = (track) => {
        if (!isAuthed) { requestLogin(); return; }
        if (settings.queue !== false && queue.length > 1) {
            setPendingTrack(track);
            return;
        }
        playTrackNow(track);
    };

    const renderCard = (track) => (
        <Box
            key={track.id}
            onClick={() => handlePlayNow(track)}
            sx={{
                width: expanded ? '100%' : { xs: '34vw', sm: '180px' },
                maxWidth: expanded ? '100%' : { xs: '150px', sm: '180px' },
                minWidth: 0,
                flexShrink: 0,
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
                    bgcolor: '#555555',
                    overflow: 'hidden',
                }}
            >
                <TrackCover src={track.cover} alt={track.title} sizes="180px" />

                <Typography
                    sx={{
                        position: 'absolute', top: 8, left: 8,
                        color: '#ffffff', fontSize: '12px', fontWeight: 700,
                        letterSpacing: '0.3px',
                        textShadow: '0 1px 6px rgba(0,0,0,0.8)',
                        pointerEvents: 'none',
                    }}
                >
                    DR 4
                </Typography>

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
                        onClick={(e) => { e.stopPropagation(); handlePlayNow(track); }}
                        sx={{ color: 'white', bgcolor: 'rgba(255,255,255,0.2)', '&:hover': { bgcolor: 'rgba(255,255,255,0.4)' } }}
                    >
                        <PlayArrowRoundedIcon sx={{ fontSize: 32 }} />
                    </IconButton>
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
        <Box id="subtitles-section" sx={{ mb: { xs: 2.5, sm: 4 }, px: { xs: 3.5, sm: 4 } }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: { xs: 1.25, sm: 2 }, flexWrap: 'nowrap' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
                    <Typography noWrap sx={{ color: '#a0a0a0', fontSize: { xs: '13px', sm: '14px' }, fontWeight: { xs: 600, sm: 400 } }}>
                        {title}
                    </Typography>
                    {subtitleTracks.length > 0 && (
                        <Typography sx={{ color: '#666666', fontSize: '12px' }}>
                            {subtitleTracks.length}
                        </Typography>
                    )}
                </Box>
                {subtitleTracks.length > 0 && (
                    <ExpandSectionButton
                        expanded={expanded}
                        count={subtitleTracks.length}
                        onToggle={() => {
                            setExpanded((prev) => !prev);
                            setPage(1);
                        }}
                    />
                )}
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
                        totalItems={subtitleTracks.length}
                        pageSize={PAGE_SIZE}
                        onPageChange={setPage}
                    />
                </>
            ) : (
                <ScrollRow gap={{ xs: 1.25, sm: 2 }}>
                    {subtitleTracks.length > 0 ? (
                        subtitleTracks.map(renderCard)
                    ) : (
                        <Typography sx={{ color: '#666666', fontSize: '13px', py: 2, flexShrink: 0 }}>
                            Здесь появятся треки с субтитрами — поставь песню с текстом, и она окажется в этом разделе
                        </Typography>
                    )}
                </ScrollRow>
            )}

            <QueueClearDialog
                track={pendingTrack}
                queueCount={queue.length}
                open={Boolean(pendingTrack)}
                onCancel={() => setPendingTrack(null)}
                onConfirm={() => { if (pendingTrack) playTrackNow(pendingTrack); setPendingTrack(null); }}
                onEnqueue={() => { if (pendingTrack) addToQueue(pendingTrack); setPendingTrack(null); }}
            />
        </Box>
    );
}
