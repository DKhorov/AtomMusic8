"use client";
import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Button from '@mui/material/Button';
import QueueClearDialog from '../QueueClearDialog';
import TrackColumnsGrid from '../TrackColumnsGrid';
import SectionPagination, { ExpandSectionButton } from '../SectionPagination';
import { useSettings } from '../../context/SettingsContext';
import { api } from '../../lib/axios';
import { useMusic } from '../../context/MusicContext';
import { useAuth } from '../../context/AuthContext';
import { formatTrackRow } from '../../lib/trackFormat';
import { filterVisibleTracks } from '../../lib/hiddenTracks';
import { getCachedTracks, setCachedTracks, shouldRefreshTracks, isClientHydrated } from '../../lib/homeCache';
import { useRouter } from 'next/navigation';

export default function SectionGrid({ title }) {
    const { tracks, setTracks, queue, playTrackNow, addToQueue, favoriteIds, toggleFavorite } = useMusic();
    const { isAuthed, requestLogin } = useAuth();
    const settings = useSettings();
    const router = useRouter();
    const [pendingTrack, setPendingTrack] = useState(null);
    const [playlistMenuAnchor, setPlaylistMenuAnchor] = useState(null);
    const [trackForPlaylist, setTrackForPlaylist] = useState(null);
    const [playlists, setPlaylists] = useState([]);
    const [loadingPlaylists, setLoadingPlaylists] = useState(false);
    const [expanded, setExpanded] = useState(false);
    const [page, setPage] = useState(1);
    const PAGE_SIZE = 12;

    const loadPlaylists = async () => {
        if (!isAuthed) return;
        setLoadingPlaylists(true);
        try {
            const res = await api.get("/music/playlists");
            setPlaylists(res.data.playlists || []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoadingPlaylists(false);
        }
    };

    const openPlaylistMenu = (event, track) => {
        event.stopPropagation();
        if (!isAuthed) { requestLogin(); return; }
        setTrackForPlaylist(track);
        setPlaylistMenuAnchor(event.currentTarget);
        loadPlaylists();
    };

    const addToPlaylist = async (playlistId) => {
        if (!trackForPlaylist) return;
        try {
            await api.post(`/music/playlists/${playlistId}/tracks`, { trackId: trackForPlaylist.id });
            setPlaylistMenuAnchor(null);
            setTrackForPlaylist(null);
        } catch (err) {
            console.error(err);
        }
    };

    const handleHeart = (event, track) => {
        event.stopPropagation();
        if (!isAuthed) { requestLogin(); return; }
        toggleFavorite(track);
    };

    const handlePlayNow = (track) => {
        if (!isAuthed) { requestLogin(); return; }
        if (settings.queue !== false && queue.length > 1) {
            setPendingTrack(track);
            return;
        }
        playTrackNow(track);
    };

    const confirmReplaceQueue = () => {
        if (pendingTrack) playTrackNow(pendingTrack);
        setPendingTrack(null);
    };

    const enqueueInstead = () => {
        if (pendingTrack) addToQueue(pendingTrack);
        setPendingTrack(null);
    };

    useEffect(() => {
        if (!isAuthed) return;
        const cached = getCachedTracks();
        if (cached.length > 0 && tracks.length === 0) {
            setTracks(filterVisibleTracks(cached));
        }
        if (!shouldRefreshTracks() && cached.length > 0) return;

        const fetchMusic = async () => {
            try {
                const res = await api.get("/music/list");
                const formatted = filterVisibleTracks((res.data.tracks || []).map(formatTrackRow));
                setCachedTracks(formatted);
                setTracks(formatted);
            } catch (err) {
                console.error("Ошибка получения музыки:", err?.message || err);
            }
        };
        fetchMusic();
    }, [isAuthed, setTracks, tracks.length]);

    const visibleTracks = filterVisibleTracks(
        tracks.length > 0 ? tracks : (isClientHydrated() ? getCachedTracks() : [])
    );
    const totalPages = Math.max(1, Math.ceil(visibleTracks.length / PAGE_SIZE));
    const safePage = Math.min(page, totalPages);
    const renderedTracks = expanded
        ? visibleTracks.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)
        : visibleTracks;

    return (
        <Box sx={{ mb: { xs: 2.5, sm: 4 }, px: { xs: 3.5, sm: 4 } }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: { xs: 1.25, sm: 2 }, flexWrap: 'nowrap' }}>
                <Typography noWrap sx={{ color: '#a0a0a0', fontSize: { xs: '13px', sm: '14px' }, fontWeight: { xs: 600, sm: 400 }, minWidth: 0 }}>{title}</Typography>
                {visibleTracks.length > 0 && (
                    <ExpandSectionButton
                        expanded={expanded}
                        count={visibleTracks.length}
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
                loading={visibleTracks.length === 0}
                keyPrefix="wave"
                favoriteIds={favoriteIds}
                onPlay={handlePlayNow}
                onFavorite={handleHeart}
                onAddToQueue={settings.queue !== false ? addToQueue : undefined}
                onOpenMenu={isAuthed ? openPlaylistMenu : undefined}
            />

            {expanded && (
                <SectionPagination
                    page={safePage}
                    totalPages={totalPages}
                    totalItems={visibleTracks.length}
                    pageSize={PAGE_SIZE}
                    onPageChange={setPage}
                />
            )}

            <QueueClearDialog
                track={pendingTrack}
                queueCount={queue.length}
                open={Boolean(pendingTrack)}
                onCancel={() => setPendingTrack(null)}
                onConfirm={confirmReplaceQueue}
                onEnqueue={enqueueInstead}
            />

            <Menu
                anchorEl={playlistMenuAnchor}
                open={Boolean(playlistMenuAnchor)}
                onClose={() => { setPlaylistMenuAnchor(null); setTrackForPlaylist(null); }}
                sx={{ '& .MuiPaper-root': { bgcolor: '#1e1e1e', border: '1px solid rgba(255,255,255,0.1)' } }}
            >
                {loadingPlaylists ? (
                    <MenuItem disabled sx={{ color: '#fff', px: 2, py: 1 }}>Загрузка...</MenuItem>
                ) : playlists.length === 0 ? (
                    <MenuItem disabled sx={{ color: '#fff', px: 2, py: 1 }}>Нет плейлистов. <Button size="small" onClick={() => { setPlaylistMenuAnchor(null); router.push('/playlist/create'); }}>Создать</Button></MenuItem>
                ) : (
                    playlists.map((pl) => (
                        <MenuItem
                            key={pl.id}
                            onClick={() => addToPlaylist(pl.id)}
                            sx={{ color: '#fff', '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' } }}
                        >
                            {pl.title} ({pl.tracks_count || 0})
                        </MenuItem>
                    ))
                )}
            </Menu>
        </Box>
    );
}
