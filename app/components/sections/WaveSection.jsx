// Product Name: NextJS App Product Version: 1.0 Product Type: Component Language: JavaScript File Name: src/components/SectionGrid.jsx Author: User Company Name: N/A Date last update: 2026-10-20
"use client";
import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Button from '@mui/material/Button';
import { PlayArrowRoundedIcon, AddRoundedIcon, PlaylistPlayRoundedIcon } from '../icons';
import TrackCover from '../TrackCover';
import { PixelHeartIcon } from '../PixelCover';
import QueueClearDialog from '../QueueClearDialog';
import ScrollRow from '../ScrollRow';
import SectionPagination, { ExpandSectionButton } from '../SectionPagination';
import { useSettings } from '../../context/SettingsContext';
import { api } from '../../lib/axios';
import { useMusic } from '../../context/MusicContext';
import { useAuth } from '../../context/AuthContext';
import { formatTrackRow } from '../../lib/trackFormat';
import { filterVisibleTracks } from '../../lib/hiddenTracks';
import { getCachedTracks, setCachedTracks, shouldRefreshTracks, isClientHydrated } from '../../lib/homeCache';
import { useRouter } from 'next/navigation';

function PixelFavoriteButton({ isFavorite, onClick }) {
    const [animate, setAnimate] = useState(false);

    const handleClick = (e) => {
        setAnimate(true);
        setTimeout(() => setAnimate(false), 450);
        onClick(e);
    };

    return (
        <Box
            component="button"
            onClick={handleClick}
            sx={{
                position: 'absolute',
                bottom: 8,
                right: 8,
                background: 'none',
                border: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                outline: 'none',
                p: 0,
                transition: 'transform 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                '&:hover': {
                    transform: 'scale(1.2)',
                },
                '&:active': {
                    transform: 'scale(0.9)',
                },
                '@keyframes heartPulse': {
                    '0%': { transform: 'scale(1)' },
                    '30%': { transform: 'scale(1.35)' },
                    '60%': { transform: 'scale(0.85)' },
                    '100%': { transform: 'scale(1)' },
                }
            }}
        >
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    animation: animate ? 'heartPulse 0.45s cubic-bezier(0.175, 0.885, 0.32, 1.275)' : 'none',
                    filter: isFavorite ? 'drop-shadow(0px 0px 8px #ff4f7b)' : 'drop-shadow(0px 0px 4px rgba(0,0,0,0.7))',
                    transition: 'filter 0.3s ease',
                }}
            >
                <PixelHeartIcon isFavorite={isFavorite} size={22} />
            </Box>
        </Box>
    );
}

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

    const renderTrackCard = (track) => (
        <Box
            key={track.id}
            onClick={() => handlePlayNow(track)}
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
                    bgcolor: '#555555',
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
                        justifyContent: 'center'
                    }}
                >
                    <IconButton
                        onClick={(e) => { e.stopPropagation(); handlePlayNow(track); }}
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

                    {isAuthed && (
                        <IconButton
                            onClick={(e) => openPlaylistMenu(e, track)}
                            sx={{ position: 'absolute', top: 4, left: 4, color: 'white', bgcolor: 'rgba(0,0,0,0.4)', p: 0.5, '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' } }}
                        >
                            <PlaylistPlayRoundedIcon sx={{ fontSize: 18 }} />
                        </IconButton>
                    )}
                </Box>

                <PixelFavoriteButton
                    isFavorite={favoriteIds.has(track.id)}
                    onClick={(e) => handleHeart(e, track)}
                />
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
                        {renderedTracks.map(renderTrackCard)}
                    </Box>
                    <SectionPagination
                        page={safePage}
                        totalPages={totalPages}
                        totalItems={visibleTracks.length}
                        pageSize={PAGE_SIZE}
                        onPageChange={setPage}
                    />
                </>
            ) : (
                <ScrollRow gap={{ xs: 1.25, sm: 2 }}>
                    {visibleTracks.length > 0 ? (
                        visibleTracks.map(renderTrackCard)
                    ) : (
                        [...Array(8)].map((_, i) => (
                            <Box key={i} sx={{ width: { xs: '34vw', sm: '180px' }, maxWidth: { xs: '150px', sm: '180px' }, aspectRatio: '1 / 1', bgcolor: '#333333', borderRadius: { xs: '8px', sm: '4px' }, flexShrink: 0 }} />
                        ))
                    )}
                </ScrollRow>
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
                    <>
                        {playlists.map((pl) => (
                            <MenuItem
                                key={pl.id}
                                onClick={() => addToPlaylist(pl.id)}
                                sx={{ color: '#fff', '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' } }}
                            >
                                {pl.title} ({pl.tracks_count || 0})
                            </MenuItem>
                        ))}
                    </>
                )}
            </Menu>
        </Box>
    );
}