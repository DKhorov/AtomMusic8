"use client";
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import { PaginationPrevIcon, PaginationNextIcon } from './icons';

export function ExpandSectionButton({ expanded, onToggle, count }) {
    return (
        <Button
            type="button"
            size="small"
            onClick={onToggle}
            sx={{
                color: expanded ? '#000' : '#fff',
                bgcolor: expanded ? '#fff' : 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.14)',
                borderRadius: '999px',
                textTransform: 'none',
                fontSize: '12px',
                fontWeight: 600,
                px: { xs: 1.4, sm: 1.75 },
                py: 0.35,
                minHeight: 28,
                minWidth: 0,
                flexShrink: 0,
                whiteSpace: 'nowrap',
                '&:hover': {
                    bgcolor: expanded ? '#e5e5e5' : 'rgba(255,255,255,0.16)',
                },
            }}
        >
            {expanded ? (
                'Свернуть'
            ) : count ? (
                <>
                    <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>
                        Раскрыть полностью ({count})
                    </Box>
                    <Box component="span" sx={{ display: { xs: 'inline', sm: 'none' } }}>
                        {count}
                    </Box>
                </>
            ) : (
                <>
                    <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>
                        Раскрыть полностью
                    </Box>
                    <Box component="span" sx={{ display: { xs: 'inline', sm: 'none' } }}>
                        Все
                    </Box>
                </>
            )}
        </Button>
    );
}

export default function SectionPagination({ page, totalPages, totalItems, pageSize, onPageChange }) {
    if (totalPages <= 1) return null;

    const start = (page - 1) * pageSize + 1;
    const end = Math.min(page * pageSize, totalItems);

    // Строим компактный список страниц с "..."
    const pages = [];
    for (let i = 1; i <= totalPages; i++) {
        if (i === 1 || i === totalPages || Math.abs(i - page) <= 1) {
            pages.push(i);
        } else if (pages[pages.length - 1] !== '...') {
            pages.push('...');
        }
    }

    return (
        <Box
            sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 1.5,
                mt: 2.5,
                pt: 2,
                borderTop: '1px solid rgba(255,255,255,0.07)',
            }}
        >
            <Typography sx={{ color: '#8e8e93', fontSize: '12.5px', fontFamily: 'var(--font-sf-rounded)' }}>
                Показано {start}–{end} из {totalItems}
            </Typography>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                <IconButton
                    size="small"
                    disabled={page <= 1}
                    onClick={() => onPageChange(page - 1)}
                    aria-label="Предыдущая страница"
                    sx={{
                        width: 34,
                        height: 34,
                        color: '#fff',
                        bgcolor: 'rgba(255,255,255,0.08)',
                        '&:hover': { bgcolor: 'rgba(255,255,255,0.16)' },
                        '&.Mui-disabled': { color: 'rgba(255,255,255,0.25)', bgcolor: 'rgba(255,255,255,0.03)' },
                    }}
                >
                    <PaginationPrevIcon sx={{ fontSize: 16 }} />
                </IconButton>

                {pages.map((item, idx) =>
                    item === '...' ? (
                        <Typography key={`dots-${idx}`} sx={{ color: '#71717a', px: 0.5, fontSize: '13px' }}>
                            …
                        </Typography>
                    ) : (
                        <Button
                            key={item}
                            type="button"
                            onClick={() => onPageChange(item)}
                            sx={{
                                minWidth: 34,
                                height: 34,
                                px: 1,
                                borderRadius: '10px',
                                fontSize: '13px',
                                fontWeight: 700,
                                bgcolor: item === page ? '#fff' : 'rgba(255,255,255,0.06)',
                                color: item === page ? '#000' : '#d4d4d8',
                                '&:hover': {
                                    bgcolor: item === page ? '#e5e5e5' : 'rgba(255,255,255,0.14)',
                                },
                            }}
                        >
                            {item}
                        </Button>
                    )
                )}

                <IconButton
                    size="small"
                    disabled={page >= totalPages}
                    onClick={() => onPageChange(page + 1)}
                    aria-label="Следующая страница"
                    sx={{
                        width: 34,
                        height: 34,
                        color: '#fff',
                        bgcolor: 'rgba(255,255,255,0.08)',
                        '&:hover': { bgcolor: 'rgba(255,255,255,0.16)' },
                        '&.Mui-disabled': { color: 'rgba(255,255,255,0.25)', bgcolor: 'rgba(255,255,255,0.03)' },
                    }}
                >
                    <PaginationNextIcon sx={{ fontSize: 16 }} />
                </IconButton>
            </Box>
        </Box>
    );
}
