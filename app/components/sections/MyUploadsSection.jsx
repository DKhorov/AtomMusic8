"use client";
import { useEffect, useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import { PlayArrowRoundedIcon, AddRoundedIcon, CloudUploadRoundedIcon } from '../icons';
import TrackCover from '../TrackCover';
import { PixelHeartIcon } from '../PixelCover';
import QueueClearDialog from '../QueueClearDialog';
import ScrollRow from '../ScrollRow';
import { useMusic } from '../../context/MusicContext';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';
import { getMyUploads, MY_UPLOADS_EVENT, resolveMyUploadTracks } from '../../lib/myUploads';

export default function MyUploadsSection({ title = "Мои загрузки" }) {
    const { tracks, queue, playTrackNow, addToQueue, favoriteIds, toggleFavorite } = useMusic();
    const { isAuthed, requestLogin } = useAuth();
    const settings = useSettings();

    const [savedUploads, setSavedUploads] = useState([]);
    const [pendingTrack, setPendingTrack] = useState(null);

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

    return (
        <Box id="my-uploads" sx={{ mb: { xs: 2.5, sm: 4 }, px: { xs: 2, sm: 4 } }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: { xs: 1.25, sm: 2 } }}>
                <CloudUploadRoundedIcon sx={{ fontSize: 17, color: '#4ade80' }} />
                <Typography sx={{ color: '#a0a0a0', fontSize: { xs: '13px', sm: '14px' }, fontWeight: { xs: 600, sm: 400 } }}>
                    {title}
                </Typography>
            </Box>

            <ScrollRow gap={{ xs: 1.25, sm: 2 }}>
                {myTracks.map((track) => {
                    const isFav = favoriteIds.has(track.id);
                    return (
                        <Box
                            key={`${track.id}-${track.title}`}
                            onClick={() => handlePlayNow(track)}
                            sx={{
                                width: { xs: '34vw', sm: '180px' },
                                maxWidth: { xs: '150px', sm: '180px' },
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
                                    borderRadius: { xs: '8px', sm: '4px' },
                                    overflow: 'hidden',
                                }}
                            >
                                <TrackCover src={track.cover} alt={track.title} sizes="180px" />

                                <Box
                                    className="cover-overlay"
                                    sx={{
                                        position: 'absolute',
                                        inset: 0,
                                        bgcolor: 'rgba(0,0,0,0.45)',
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

                                    {settings.queue !== false && (
                                        <IconButton
                                            onClick={(e) => { e.stopPropagation(); addToQueue(track); }}
                                            sx={{ position: 'absolute', top: 4, right: 4, color: 'white', bgcolor: 'rgba(0,0,0,0.4)', p: 0.5 }}
                                        >
                                            <AddRoundedIcon sx={{ fontSize: 18 }} />
                                        </IconButton>
                                    )}
                                </Box>

                                <Box
                                    component="button"
                                    onClick={(e) => handleHeart(e, track)}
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
                                        p: 0,
                                        filter: isFav ? 'drop-shadow(0px 0px 8px #ff4f7b)' : 'drop-shadow(0px 0px 4px rgba(0,0,0,0.7))',
                                    }}
                                >
                                    <PixelHeartIcon isFavorite={isFav} size={20} />
                                </Box>
                            </Box>

                            <Box className="sf-pro" sx={{ p: { xs: 1, sm: 1.5 }, width: '100%', boxSizing: 'border-box' }}>
                                <Typography className="sf-pro" noWrap sx={{ fontFamily: "var(--font-sf-rounded)", color: 'white', fontSize: { xs: '13px', sm: '14.5px' }, textAlign: 'center', fontWeight: 600 }}>
                                    {track.title}
                                </Typography>
                                <Typography className="sf-pro" noWrap sx={{ fontFamily: "var(--font-sf-rounded)", color: '#939393', fontSize: { xs: '11.5px', sm: '12.5px' }, textAlign: 'center' }}>
                                    {track.author}
                                </Typography>
                            </Box>
                        </Box>
                    );
                })}
            </ScrollRow>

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
