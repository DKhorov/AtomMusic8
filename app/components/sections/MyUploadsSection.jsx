"use client";
import { useEffect, useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { CloudUploadRoundedIcon } from '../icons';
import QueueClearDialog from '../QueueClearDialog';
import TrackColumnsGrid from '../TrackColumnsGrid';
import SectionPagination, { ExpandSectionButton } from '../SectionPagination';
import { useMusic } from '../../context/MusicContext';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';
import { getMyUploads, MY_UPLOADS_EVENT, resolveMyUploadTracks } from '../../lib/myUploads';
import { isClientHydrated } from '../../lib/homeCache';

export default function MyUploadsSection({ title = "Мои загрузки" }) {
    const { tracks, queue, playTrackNow, addToQueue, favoriteIds, toggleFavorite } = useMusic();
    const { isAuthed, requestLogin } = useAuth();
    const settings = useSettings();

    const [savedUploads, setSavedUploads] = useState(() => (isClientHydrated() ? getMyUploads() : []));
    const [pendingTrack, setPendingTrack] = useState(null);
    const [expanded, setExpanded] = useState(false);
    const [page, setPage] = useState(1);
    const PAGE_SIZE = 12;

    useEffect(() => {
        const sync = () => setSavedUploads(getMyUploads());
        sync();
        window.addEventListener(MY_UPLOADS_EVENT, sync);
        window.addEventListener('storage', sync);
        return () => {
            window.removeEventListener(MY_UPLOADS_EVENT, sync);
            window.removeEventListener('storage', sync);
        };
    }, []);

    const myTracks = useMemo(
        () => resolveMyUploadTracks(tracks, savedUploads),
        [tracks, savedUploads]
    );

    if (myTracks.length === 0) return null;

    const handlePlayNow = (track) => {
        if (!isAuthed) { requestLogin(); return; }
        if (settings.queue !== false && queue.length > 1) {
            setPendingTrack(track);
            return;
        }
        playTrackNow(track);
    };

    const handleHeart = (e, track) => {
        e.stopPropagation();
        if (!isAuthed) { requestLogin(); return; }
        toggleFavorite(track);
    };

    const totalPages = Math.max(1, Math.ceil(myTracks.length / PAGE_SIZE));
    const safePage = Math.min(page, totalPages);
    const renderedTracks = expanded
        ? myTracks.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)
        : myTracks;

    return (
        <Box id="my-uploads" sx={{ mb: { xs: 2.5, sm: 4 }, px: { xs: 3.5, sm: 4 } }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: { xs: 1.25, sm: 2 }, flexWrap: 'nowrap' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
                    <CloudUploadRoundedIcon sx={{ fontSize: 17, color: '#4ade80' }} />
                    <Typography noWrap sx={{ color: '#a0a0a0', fontSize: { xs: '13px', sm: '14px' }, fontWeight: { xs: 600, sm: 400 } }}>
                        {title}
                    </Typography>
                </Box>
                {myTracks.length > 3 && (
                    <ExpandSectionButton
                        expanded={expanded}
                        count={myTracks.length}
                        onToggle={() => {
                            setExpanded((prev) => !prev);
                            setPage(1);
                        }}
                    />
                )}
            </Box>

            <TrackColumnsGrid
                tracks={renderedTracks}
                expanded={expanded}
                keyPrefix="uploads"
                favoriteIds={favoriteIds}
                onPlay={handlePlayNow}
                onFavorite={handleHeart}
                onAddToQueue={settings.queue !== false ? addToQueue : undefined}
            />

            {expanded && (
                <SectionPagination
                    page={safePage}
                    totalPages={totalPages}
                    totalItems={myTracks.length}
                    pageSize={PAGE_SIZE}
                    onPageChange={setPage}
                />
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
