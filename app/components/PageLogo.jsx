"use client";
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { useRouter } from 'next/navigation';
import { ArrowBackRoundedIcon } from './icons';

export default function PageLogo({ mb = 2.5, backHref = '/', backLabel = 'На главную', showBack = true, extra = null }) {
    const router = useRouter();
    return (
        <Box
            sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 1.5,
                mb,
                flexWrap: 'wrap',
            }}
        >
            <Box
                component="img"
                src="/7.png"
                alt=""
                onClick={() => router.push('/')}
                sx={{
                    width: 30,
                    height: 30,
                    objectFit: 'contain',
                    display: 'block',
                    cursor: 'pointer',
                    opacity: 0.92,
                    '&:hover': { opacity: 1 },
                }}
            />

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                {extra}
                {showBack && (
                    <Button
                        type="button"
                        onClick={() => router.push(backHref)}
                        startIcon={<ArrowBackRoundedIcon />}
                        sx={{
                            color: '#d4d4d8',
                            bgcolor: 'rgba(255,255,255,0.08)',
                            borderRadius: '999px',
                            textTransform: 'none',
                            fontSize: '13px',
                            fontWeight: 600,
                            px: 2,
                            py: 0.6,
                            '&:hover': { color: '#fff', bgcolor: 'rgba(255,255,255,0.16)' },
                        }}
                    >
                        {backLabel}
                    </Button>
                )}
            </Box>
        </Box>
    );
}
