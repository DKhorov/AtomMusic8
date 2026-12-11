"use client";
import { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import { PlayArrowRoundedIcon, AddRoundedIcon } from './icons';
import TrackCover from './TrackCover';
import { PixelHeartIcon } from './PixelCover';
import ScrollRow from './ScrollRow';

function chunkIntoColumns(items, rowsPerCol = 3) {
    const cols = [];
    for (let i = 0; i < items.length; i += rowsPerCol) {
        cols.push(items.slice(i, i + rowsPerCol));
    }
    return cols;
}

function RowHeartButton({ isFavorite, onClick }) {
    const [animate, setAnimate] = useState(false);

    const handleClick = (e) => {
        e.stopPropagation();
        setAnimate(true);
        setTimeout(() => setAnimate(false), 400);
        onClick(e);
    };

    return (
        <Box
            component="button"
            type="button"
            aria-label={isFavorite ? 'Убрать из избранного' : 'В избранное'}
            onClick={handleClick}
            sx={{
                background: 'none',
                border: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                outline: 'none',
                p: 0.65,
                borderRadius: '999px',
                transition: 'transform 0.16s ease, background 0.16s ease',
                '&:hover': { bgcolor: 'rgba(255,255,255,0.08)', transform: 'scale(1.08)' },
                '&:active': { transform: 'scale(0.92)' },
                '@keyframes rowHeartPop': {
                    '0%': { transform: 'scale(1)' },
                    '35%': { transform: 'scale(1.3)' },
                    '100%': { transform: 'scale(1)' },
                },
            }}
        >
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    animation: animate ? 'rowHeartPop 0.38s cubic-bezier(0.175, 0.885, 0.32, 1.275)' : 'none',
                    filter: isFavorite ? 'drop-shadow(0px 0px 6px #ff4f7b)' : 'none',
                }}
            >
                <PixelHeartIcon isFavorite={isFavorite} size={18} />
            </Box>
        </Box>
    );
}

export function TrackGridRow({
    track,
    onPlay,
    isFavorite = false,
    onFavorite,
    onAddToQueue,
    onOpenMenu,
    badge,
}) {
    return (
        <Box
            onClick={() => onPlay?.(track)}
            sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.4,
                p: 0.5,
                pr: 0.75,
                borderRadius: '10px',
                cursor: 'pointer',
                minWidth: 0,
                transition: 'background 0.15s ease, transform 0.12s ease',
                '&:hover': { bgcolor: 'rgba(255,255,255,0.06)' },
                '&:active': { transform: 'scale(0.99)' },
                '&:hover .row-play-overlay': { opacity: 1 },
            }}
        >
            <Box
                sx={{
                    position: 'relative',
                    width: { xs: 52, sm: 56 },
                    height: { xs: 52, sm: 56 },
                    borderRadius: '8px',
                    bgcolor: '#26262b',
                    overflow: 'hidden',
                    flexShrink: 0,
                }}
            >
                <TrackCover src={track.cover} alt={track.title} sizes="64px" />

                {badge && (
                    <Typography
                        sx={{
                            position: 'absolute',
                            top: 3,
                            left: 4,
                            color: '#ffffff',
                            fontSize: '9px',
                            fontWeight: 700,
                            lineHeight: 1,
                            textShadow: '0 1px 4px rgba(0,0,0,0.9)',
                            pointerEvents: 'none',
                        }}
                    >
                        {badge}
                    </Typography>
                )}

                <Box
                    className="row-play-overlay"
                    sx={{
                        position: 'absolute',
                        inset: 0,
                        bgcolor: 'rgba(0,0,0,0.48)',
                        opacity: 0,
                        transition: 'opacity 0.16s ease',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}
                >
                    <PlayArrowRoundedIcon sx={{ fontSize: 24, color: '#ffffff' }} />
                </Box>
            </Box>

            <Box className="sf-pro" sx={{ flex: 1, minWidth: 0 }}>
                <Typography
                    className="sf-pro"
                    noWrap
                    sx={{
                        fontFamily: 'var(--font-sf-rounded)',
                        color: '#ffffff',
                        fontSize: { xs: '14px', sm: '14.5px' },
                        fontWeight: 600,
                        lineHeight: 1.28,
                    }}
                >
                    {track.title}
                </Typography>
                <Typography
                    className="sf-pro"
                    noWrap
                    sx={{
                        fontFamily: 'var(--font-sf-rounded)',
                        color: '#939393',
                        fontSize: { xs: '12px', sm: '12.5px' },
                        lineHeight: 1.32,
                        mt: 0.15,
                    }}
                >
                    {track.author}
                </Typography>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.25, flexShrink: 0 }}>
                {onFavorite && (
                    <RowHeartButton
                        isFavorite={isFavorite}
                        onClick={(e) => onFavorite(e, track)}
                    />
                )}

                {onAddToQueue && (
                    <IconButton
                        size="small"
                        title="В очередь"
                        onClick={(e) => {
                            e.stopPropagation();
                            onAddToQueue(track);
                        }}
                        sx={{
                            color: 'rgba(255,255,255,0.52)',
                            p: 0.65,
                            '&:hover': { color: '#ffffff', bgcolor: 'rgba(255,255,255,0.08)' },
                        }}
                    >
                        <AddRoundedIcon sx={{ fontSize: 18 }} />
                    </IconButton>
                )}

                {onOpenMenu && (
                    <IconButton
                        size="small"
                        title="Добавить в плейлист"
                        aria-label="Ещё"
                        onClick={(e) => onOpenMenu(e, track)}
                        sx={{
                            color: 'rgba(255,255,255,0.52)',
                            p: 0.65,
                            '&:hover': { color: '#ffffff', bgcolor: 'rgba(255,255,255,0.08)' },
                        }}
                    >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                            <circle cx="5" cy="12" r="2" />
                            <circle cx="12" cy="12" r="2" />
                            <circle cx="19" cy="12" r="2" />
                        </svg>
                    </IconButton>
                )}
            </Box>
        </Box>
    );
}

export default function TrackColumnsGrid({
    tracks,
    expanded = false,
    rowsPerColumn = 3,
    loading = false,
    keyPrefix = 'track',
    favoriteIds,
    onPlay,
    onFavorite,
    onAddToQueue,
    onOpenMenu,
    badge,
}) {
    if (loading) {
        return (
            <ScrollRow gap={{ xs: 2, sm: 2.5 }} snap="mandatory">
                {[0, 1].map((colIdx) => (
                    <Box
                        key={`skel-col-${colIdx}`}
                        sx={{
                            width: { xs: 'calc(100vw - 76px)', sm: '320px', md: '340px' },
                            maxWidth: '340px',
                            flexShrink: 0,
                            scrollSnapAlign: 'start',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 1.15,
                        }}
                    >
                        {[0, 1, 2].map((rowIdx) => (
                            <Box key={rowIdx} sx={{ display: 'flex', alignItems: 'center', gap: 1.4, p: 0.5 }}>
                                <Box sx={{ width: 52, height: 52, borderRadius: '8px', bgcolor: '#222226', flexShrink: 0 }} />
                                <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 0.8 }}>
                                    <Box sx={{ width: '68%', height: 13, borderRadius: '4px', bgcolor: '#222226' }} />
                                    <Box sx={{ width: '42%', height: 11, borderRadius: '4px', bgcolor: '#1a1a1e' }} />
                                </Box>
                            </Box>
                        ))}
                    </Box>
                ))}
            </ScrollRow>
        );
    }

    if (expanded) {
        return (
            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: {
                        xs: '1fr',
                        md: 'repeat(2, minmax(0, 1fr))',
                        lg: 'repeat(3, minmax(0, 1fr))',
                    },
                    columnGap: 2.5,
                    rowGap: 1,
                }}
            >
                {tracks.map((track) => (
                    <TrackGridRow
                        key={`${keyPrefix}-${track.id}`}
                        track={track}
                        onPlay={onPlay}
                        isFavorite={favoriteIds ? favoriteIds.has(track.id) : false}
                        onFavorite={onFavorite}
                        onAddToQueue={onAddToQueue}
                        onOpenMenu={onOpenMenu}
                        badge={badge}
                    />
                ))}
            </Box>
        );
    }

    const columns = chunkIntoColumns(tracks, rowsPerColumn);

    return (
        <ScrollRow gap={{ xs: 2, sm: 2.5 }} snap="mandatory">
            {columns.map((col, colIdx) => (
                <Box
                    key={`${keyPrefix}-col-${colIdx}`}
                    sx={{
                        width: { xs: 'calc(100vw - 76px)', sm: '320px', md: '340px' },
                        maxWidth: '340px',
                        flexShrink: 0,
                        scrollSnapAlign: 'start',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 0.85,
                    }}
                >
                    {col.map((track) => (
                        <TrackGridRow
                            key={`${keyPrefix}-${track.id}`}
                            track={track}
                            onPlay={onPlay}
                            isFavorite={favoriteIds ? favoriteIds.has(track.id) : false}
                            onFavorite={onFavorite}
                            onAddToQueue={onAddToQueue}
                            onOpenMenu={onOpenMenu}
                            badge={badge}
                        />
                    ))}
                </Box>
            ))}
        </ScrollRow>
    );
}
