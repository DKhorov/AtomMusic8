"use client";
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useRouter } from 'next/navigation';
import TrackCover from '../TrackCover';
import PixelCover from '../PixelCover';
import ScrollRow from '../ScrollRow';
import { ExpandSectionButton } from '../SectionPagination';
import { useAuth } from '../../context/AuthContext';
import { useMusic } from '../../context/MusicContext';
import { getMyUploads, MY_UPLOADS_EVENT } from '../../lib/myUploads';

function PlaylistTile({ label, href, onClick, clickable, expanded, children }) {
    const inner = (
        <>
            <Box
                title={label}
                sx={{
                    position: 'relative',
                    width: '100%',
                    aspectRatio: '1 / 1',
                    bgcolor: '#222222',
                    borderRadius: { xs: '10px', sm: '4px' },
                    overflow: 'hidden',
                    cursor: clickable ? 'pointer' : 'default',
                    transition: clickable ? 'transform 0.16s' : 'none',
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
        </>
    );

    const tileSx = {
        flexShrink: 0,
        width: expanded ? '100%' : { xs: '30vw', sm: '180px' },
        maxWidth: expanded ? '100%' : { xs: '124px', sm: '180px' },
        minWidth: 0,
        display: 'block',
        textDecoration: 'none',
        cursor: clickable ? 'pointer' : 'default',
    };

    if (href) {
        return (
            <Box component={Link} href={href} sx={tileSx}>
                {inner}
            </Box>
        );
    }

    return (
        <Box role={clickable ? 'button' : undefined} tabIndex={clickable ? 0 : undefined} onClick={onClick} sx={tileSx}>
            {inner}
        </Box>
    );
}

export default function TrackGrid({ title }) {
    const router = useRouter();
    const { isAuthed, user } = useAuth();
    const { currentTrack, toggleFullPlayer } = useMusic();
    const avatarUrl = user?.avatarUrl || '/1.png';
    const [hasUploads, setHasUploads] = useState(false);
    const [expanded, setExpanded] = useState(false);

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

    const tiles = (
        <>
            <PlaylistTile label="Поиск" clickable expanded={expanded} href="/search">
                <PixelCover type="search" color="amber" seed={33} />
            </PlaylistTile>

            <PlaylistTile label="Добавить трек" clickable expanded={expanded} href="/upload">
                <PixelCover type="plus" color="gray" seed={10} />
            </PlaylistTile>

            {hasUploads && (
                <PlaylistTile
                    label="Мои загрузки"
                    clickable
                    expanded={expanded}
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

            <PlaylistTile label="Создать плейлист" clickable expanded={expanded} href="/playlist/create">
                <PixelCover type="playlist" color="blue" seed={25} />
            </PlaylistTile>

            <PlaylistTile label="Карточки" clickable expanded={expanded} href="/cards">
                <PixelCover type="cards" color="purple" seed={64} />
            </PlaylistTile>

            <PlaylistTile label="Избранное" clickable expanded={expanded} href="/favorites">
                <PixelCover type="heart" color="pink" seed={88} />
            </PlaylistTile>

            {currentTrack && (
                <PlaylistTile label="Перейти к треку" clickable expanded={expanded} onClick={() => toggleFullPlayer(true)}>
                    <PixelCover type="expand" color="cyan" seed={52} />
                </PlaylistTile>
            )}

            <PlaylistTile label="Мой профиль" clickable expanded={expanded} href="/profile">
                <TrackCover src={avatarUrl} alt={isAuthed ? (user?.username || 'Профиль') : 'Аватар'} sizes="180px" />
            </PlaylistTile>
        </>
    );

    return (
        <Box sx={{ mb: { xs: 2.5, sm: 4 }, px: { xs: 3.5, sm: 4 } }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: { xs: 1.25, sm: 2 }, flexWrap: 'nowrap' }}>
                <Typography noWrap sx={{ color: '#a0a0a0', fontSize: { xs: '13px', sm: '14px' }, fontWeight: { xs: 600, sm: 400 }, minWidth: 0 }}>{title}</Typography>
                <Box sx={{ display: { xs: 'inline-flex', md: 'none' } }}>
                    <ExpandSectionButton
                        expanded={expanded}
                        onToggle={() => setExpanded((prev) => !prev)}
                    />
                </Box>
            </Box>

            {expanded ? (
                <Box
                    sx={{
                        display: 'grid',
                        gridTemplateColumns: {
                            xs: 'repeat(3, minmax(0, 1fr))',
                            sm: 'repeat(auto-fill, minmax(150px, 1fr))',
                        },
                        gap: { xs: 1.25, sm: 2.5 },
                    }}
                >
                    {tiles}
                </Box>
            ) : (
                <ScrollRow gap={{ xs: 1.25, sm: 3 }}>
                    {tiles}
                </ScrollRow>
            )}
        </Box>
    );
}
