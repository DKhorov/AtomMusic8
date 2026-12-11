"use client";
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import { CARD_DRAFT_EVENT, loadLastDraft } from '../../lib/cardStorage';

export default function CardStudioBanner() {
  const [lastDraft, setLastDraft] = useState(null);

  useEffect(() => {
    const sync = () => setLastDraft(loadLastDraft());
    sync();
    window.addEventListener(CARD_DRAFT_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(CARD_DRAFT_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  return (
    <Box sx={{ px: { xs: 3.5, sm: 4 }, mb: { xs: 2.5, sm: 3.5 } }}>
      <Box
        sx={{
          borderRadius: { xs: '14px', sm: '16px' },
          border: '1px solid rgba(255,255,255,0.09)',
          bgcolor: '#121215',
          p: { xs: 2, sm: 2.5 },
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          alignItems: { xs: 'stretch', md: 'center' },
          justifyContent: 'space-between',
          gap: 2,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.75, minWidth: 0 }}>
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: '12px',
              bgcolor: 'rgba(255,255,255,0.07)',
              border: '1px solid rgba(255,255,255,0.12)',
              display: 'grid',
              placeItems: 'center',
              flexShrink: 0,
            }}
          >
            <Box
              component="img"
              src="/7.png"
              alt="AtomGlide Music"
              sx={{ width: 22, height: 22, objectFit: 'contain', display: 'block' }}
            />
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Typography
              sx={{
                color: '#ffffff',
                fontSize: { xs: '15px', sm: '17px' },
                fontWeight: 700,
                lineHeight: 1.25,
              }}
            >
              Карточки с текстом песен
            </Typography>
            <Typography
              className="sf-pro"
              sx={{
                fontFamily: 'var(--font-sf-rounded)',
                color: 'rgba(255,255,255,0.58)',
                fontSize: { xs: '12.5px', sm: '13.5px' },
                mt: 0.35,
              }}
            >
              Листай субтитры под рамку, выбирай фон и сохраняй в стиле AtomGlide
            </Typography>
          </Box>
        </Box>

        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 1,
            flexShrink: 0,
          }}
        >
          <Button
            component={Link}
            href="/cards?new=1"
            variant="contained"
            sx={{
              bgcolor: '#ffffff',
              color: '#09090b',
              fontWeight: 700,
              fontSize: { xs: '12.5px', sm: '13px' },
              borderRadius: '999px',
              px: 2.25,
              py: 0.9,
              textTransform: 'none',
              flex: { xs: '1 1 auto', sm: '0 0 auto' },
              '&:hover': { bgcolor: 'rgba(255,255,255,0.88)' },
            }}
          >
            Создать карточку
          </Button>

          {lastDraft && (
            <Button
              component={Link}
              href="/cards?resume=1"
              variant="outlined"
              sx={{
                borderColor: 'rgba(255,255,255,0.22)',
                color: '#ffffff',
                fontWeight: 600,
                fontSize: { xs: '12.5px', sm: '13px' },
                lineHeight: 1.35,
                borderRadius: '14px',
                px: 2.25,
                py: 0.9,
                textTransform: 'none',
                flex: { xs: '1 1 auto', sm: '0 0 auto' },
                '&:hover': { borderColor: '#ffffff', bgcolor: 'rgba(255,255,255,0.08)' },
              }}
            >
              Вернуться к редактированию{lastDraft.title ? ` · ${lastDraft.title}` : ''}
            </Button>
          )}
        </Box>
      </Box>
    </Box>
  );
}
