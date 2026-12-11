"use client";
import { Suspense } from 'react';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';
import LyricCardStudio from '../components/card-studio';

function CardsStudioFallback() {
  return (
    <Box
      sx={{
        width: '100%',
        height: '100%',
        bgcolor: '#0a0a0a',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2,
        color: '#f5f5f7',
      }}
    >
      <img
        src="/7.png"
        alt="AtomGlide Music"
        style={{ width: 34, height: 34, objectFit: 'contain', opacity: 0.92 }}
      />
      <CircularProgress size={26} thickness={3.6} sx={{ color: '#ffffff' }} />
      <Typography
        sx={{
          fontSize: '13px',
          fontWeight: 600,
          color: 'rgba(255, 255, 255, 0.68)',
          letterSpacing: '0.01em',
        }}
      >
        Загрузка студии карточек...
      </Typography>
    </Box>
  );
}

export default function CardsPage() {
  return (
    <Suspense fallback={<CardsStudioFallback />}>
      <LyricCardStudio />
    </Suspense>
  );
}
