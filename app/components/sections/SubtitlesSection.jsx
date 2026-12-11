"use client";
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import QueueClearDialog from '../QueueClearDialog';
import TrackColumnsGrid from '../TrackColumnsGrid';
import SectionPagination, { ExpandSectionButton } from '../SectionPagination';
import { useMusic } from '../../context/MusicContext';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';
import { getLyricsForTitle } from '../../lib/lyricsRegistry';

export default function SubtitlesSection({ title }) {
    const router = useRouter();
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
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0 }}>
                    <Button
                        type="button"
                        size="small"
                        onClick={() => router.push('/cards')}
                        sx={{
                            color: '#fff',
                            bgcolor: 'rgba(255,255,255,0.09)',
                            border: '1px solid rgba(255,255,255,0.14)',
                            borderRadius: '999px',
                            px: 1.5,
                            py: 0.35,
                            fontSize: '11.5px',
                            fontWeight: 600,
                            textTransform: 'none',
                            minWidth: 0,
                            '&:hover': { bgcolor: 'rgba(255,255,255,0.18)' },
                        }}
                    >
                        Карточка
                    </Button>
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
            </Box>

            {subtitleTracks.length > 0 ? (
                <>
                    <TrackColumnsGrid
                        tracks={renderedTracks}
                        expanded={expanded}
                        keyPrefix="subs"
                        onPlay={handlePlayNow}
                        onAddToQueue={settings.queue !== false ? addToQueue : undefined}
                        badge="DR 4"
                    />
                    {expanded && (
                        <SectionPagination
                            page={safePage}
                            totalPages={totalPages}
                            totalItems={subtitleTracks.length}
                            pageSize={PAGE_SIZE}
                            onPageChange={setPage}
                        />
                    )}
                </>
            ) : (
                <Typography sx={{ color: '#666666', fontSize: '13px', py: 2 }}>
                    Здесь появятся треки с субтитрами — поставь песню с текстом, и она окажется в этом разделе
                </Typography>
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
