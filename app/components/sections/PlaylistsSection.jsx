"use client";
import React, { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useRouter } from 'next/navigation';
import TrackCover from '../TrackCover';
import PixelCover from '../PixelCover';
import ScrollRow from '../ScrollRow';
import { useAuth } from '../../context/AuthContext';
import { useMusic } from '../../context/MusicContext';
import { getMyUploads, MY_UPLOADS_EVENT } from '../../lib/myUploads';

function PlaylistTile({ label, onClick, clickable, children }) {
    return (
        <Box sx={{ flexShrink: 0, width: { xs: '30vw', sm: '180px' }, maxWidth: { xs: '124px', sm: '180px' }, minWidth: 0 }}>
            <Box
                onClick={onClick}
                title={label}
                sx={{
                    position: 'relative',
                    width: '100%',
                    aspectRatio: '1 / 1',
                    bgcolor: '#222222',
                    borderRadius: { xs: '10px', sm: '4px' },
                    overflow: 'hidden',
                    cursor: clickable ? 'pointer' : 'default',
                    transition: clickable ? 'transform 0.2s' : 'none',
                    ...(clickable ? { '&:hover': { transform: 'scale(1.03)' }, '&:active': { transform: 'scale(0.97)' } } : {}),
                }}
            >
                {children}
            </Box>
            <Box sx={{ p: { xs: 0.75, sm: 1.5 }, width: '100%', boxSizing: 'border-box' }}>
                <Typography noWrap sx={{ color: 'white', fontSize: { xs: '12px', sm: '14px' }, textAlign: 'center', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {label}
                </Typography>
            </Box>
        </Box>
    );
}

export default function TrackGrid({ title }) {
    const router = useRouter();
    const { isAuthed, user } = useAuth();
    const { currentTrack, toggleFullPlayer } = useMusic();
    const avatarUrl = user?.avatarUrl || '/1.png';
    const [hasUploads, setHasUploads] = useState(false);

    useEffect(() => {
        const sync = () => setHasUploads(getMyUploads().length > 0);
        sync();
        window.addEventListener(MY_UPLOADS_EVENT, sync);
        window.addEventListener('storage', sync);
        return () => {
            window.removeEventListener(MY_UPLOADS_EVENT, sync);
            window.removeEventListener('storage', sync);
        };
    }, []);

    return (
        <Box sx={{ mb: { xs: 2.5, sm: 4 }, px: { xs: 2, sm: 4 } }}>
            <Typography sx={{ color: '#a0a0a0', fontSize: { xs: '13px', sm: '14px' }, fontWeight: { xs: 600, sm: 400 }, mb: { xs: 1.25, sm: 2 } }}>{title}</Typography>
            <ScrollRow gap={{ xs: 1.25, sm: 3 }}>
                {/* Поиск треков */}
                <PlaylistTile
                    label="Поиск"
                    clickable
                    onClick={() => router.push('/search')}
                >
                    <PixelCover type="search" color="amber" seed={33} />
                </PlaylistTile>

                {/* Добавить трек */}
                <PlaylistTile
                    label="Добавить трек"
                    clickable
                    onClick={() => router.push('/upload')}
                >
                    <PixelCover type="plus" color="gray" seed={10} />
                </PlaylistTile>

                {hasUploads && (
                    <PlaylistTile
                        label="Мои загрузки"
                        clickable
                        onClick={() => {
                            const el = document.getElementById('my-uploads');
                            if (el) {
                                el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                            } else {
                                router.push('/upload');
                            }
                        }}
                    >
                        <PixelCover type="upload" color="green" seed={77} />
                    </PlaylistTile>
                )}

                {/* Создать плейлист (новая кнопка рядом) */}
                <PlaylistTile
                    label="Создать плейлист"
                    clickable
                    onClick={() => router.push('/playlist/create')}
                >
                    <PixelCover type="playlist" color="blue" seed={25} />
                </PlaylistTile>

                {/* Избранное */}
                <PlaylistTile
                    label="Избранное"
                    clickable
                    onClick={() => router.push('/favorites')}
                >
                    <PixelCover type="heart" color="pink" seed={88} />
                </PlaylistTile>

                {currentTrack && (
                    <PlaylistTile
                        label="Перейти к треку"
                        clickable
                        onClick={() => toggleFullPlayer(true)}
                    >
                        <PixelCover type="expand" color="cyan" seed={52} />
                    </PlaylistTile>
                )}

                {/* Мой профиль */}
                <PlaylistTile
                    label="Мой профиль"
                    clickable
                    onClick={() => router.push('/profile')}
                >
                    <TrackCover src={avatarUrl} alt={isAuthed ? (user?.username || 'Профиль') : 'Аватар'} sizes="180px" />
                </PlaylistTile>
            </ScrollRow>
        </Box>
    );
}