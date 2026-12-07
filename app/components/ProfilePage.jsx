"use client";
import { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Dialog from '@mui/material/Dialog';
import TextField from '@mui/material/TextField';
import CircularProgress from '@mui/material/CircularProgress';
import Snackbar from '@mui/material/Snackbar';
import Skeleton from '@mui/material/Skeleton';
import { useRouter } from 'next/navigation';
import {
    ArrowBackRoundedIcon,
    FavoriteBorderIcon,
    SettingsRoundedIcon,
    LogoutRoundedIcon,
    HeadphonesRoundedIcon,
    PersonRoundedIcon,
    EditRoundedIcon,
    QueueMusicRoundedIcon,
    CloudUploadRoundedIcon,
    ImageRoundedIcon,
    CloseRoundedIcon,
    DeleteOutlineRoundedIcon,
    ChevronRightRoundedIcon,
} from './icons';
import TrackCover from './TrackCover';
import PageLogo from './PageLogo';
import { useMusic } from '../context/MusicContext';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { api } from '../lib/axios';
import { updateAuthUser } from '../lib/auth';
import { getMyUploads } from '../lib/myUploads';

const SF_FONT = "var(--font-sf-rounded), -apple-system, BlinkMacSystemFont, sans-serif";

const VerifiedBadge = () => (
    <Box
        component="span"
        title="Подтверждённый аккаунт"
        sx={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 22,
            height: 22,
            borderRadius: '50%',
            bgcolor: '#3b82f6',
            color: '#fff',
            flexShrink: 0,
        }}
    >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
        </svg>
    </Box>
);

const formatJoinDate = (raw) => {
    if (!raw) return 'Не указана';
    const d = new Date(raw);
    if (Number.isNaN(d.getTime())) return String(raw);
    try {
        return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
    } catch {
        return d.toISOString().slice(0, 10);
    }
};

const normalizeSocialLink = (val, kind) => {
    if (!val) return '';
    const trimmed = String(val).trim();
    if (!trimmed) return '';
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    const handle = trimmed.replace(/^@/, '');
    if (kind === 'tg') return `https://t.me/${handle}`;
    if (kind === 'gh') return `https://github.com/${handle}`;
    return trimmed;
};

const editFieldSx = {
    '& .MuiOutlinedInput-root': {
        bgcolor: '#161619',
        borderRadius: '14px',
        color: '#fff',
        fontSize: '15px',
        fontFamily: SF_FONT,
        '& fieldset': { borderColor: 'rgba(255,255,255,0.1)' },
        '&:hover fieldset': { borderColor: 'rgba(255,255,255,0.28)' },
        '&.Mui-focused fieldset': { borderColor: '#fff', borderWidth: '1.5px' },
    },
    '& .MuiInputBase-input': {
        fontFamily: SF_FONT,
        fontSize: '15px',
    },
    '& .MuiInputBase-input::placeholder': {
        color: '#71717a',
        opacity: 1,
    },
};

function InfoRow({ label, value, href }) {
    return (
        <Box
            sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 2,
                py: 1.4,
                borderBottom: '1px solid rgba(255,255,255,0.06)',
                '&:last-of-type': { borderBottom: 'none' },
            }}
        >
            <Typography sx={{ color: '#8e8e93', fontSize: '13.5px', flexShrink: 0 }}>{label}</Typography>
            {href ? (
                <Typography
                    component="a"
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    noWrap
                    sx={{
                        color: '#60a5fa',
                        fontSize: '14px',
                        fontWeight: 500,
                        fontFamily: SF_FONT,
                        textAlign: 'right',
                        '&:hover': { textDecoration: 'underline' },
                    }}
                >
                    {value}
                </Typography>
            ) : (
                <Typography
                    noWrap
                    sx={{
                        color: '#fff',
                        fontSize: '14px',
                        fontWeight: 500,
                        fontFamily: SF_FONT,
                        textAlign: 'right',
                    }}
                >
                    {value || '—'}
                </Typography>
            )}
        </Box>
    );
}

export default function ProfilePage() {
    const router = useRouter();
    const { favorites, currentTrack, recentlyPlayed } = useMusic();
    const { isAuthed, user, requestLogin, logout } = useAuth();
    const settings = useSettings();
    const animate = settings.reduceMotion !== true;

    const [profile, setProfile] = useState(null);
    const [loadingProfile, setLoadingProfile] = useState(false);
    const [playlistsCount, setPlaylistsCount] = useState(0);
    const [uploadsCount, setUploadsCount] = useState(0);
    const [sessions, setSessions] = useState([]);
    const [revokingId, setRevokingId] = useState(null);

    const [editOpen, setEditOpen] = useState(false);
    const [saving, setSaving] = useState(false);
    const [uploadingAvatar, setUploadingAvatar] = useState(false);
    const [form, setForm] = useState({
        fullName: '',
        bio: '',
        socialTg: '',
        socialGh: '',
        avatarUrl: '',
    });
    const [snack, setSnack] = useState('');

    const avatarInputRef = useRef(null);

    const rawUsername = user?.username || '';

    const loadProfileData = useCallback(async () => {
        if (!isAuthed || !rawUsername) return;
        setLoadingProfile(true);
        try {
            const clean = rawUsername.replace(/^@/, '');
            const [profRes, plRes, sessRes] = await Promise.allSettled([
                api.get(`/users/profile/${encodeURIComponent(clean)}`),
                api.get('/music/playlists'),
                api.get('/users/sessions'),
            ]);

            if (profRes.status === 'fulfilled' && profRes.value?.data?.user) {
                const u = profRes.value.data.user;
                setProfile(u);
                if (u.avatarUrl && u.avatarUrl !== user?.avatarUrl) {
                    updateAuthUser({ avatarUrl: u.avatarUrl, fullName: u.fullName });
                }
            }

            if (plRes.status === 'fulfilled') {
                const list = plRes.value?.data?.playlists || [];
                setPlaylistsCount(Array.isArray(list) ? list.length : 0);
            }

            if (sessRes.status === 'fulfilled') {
                const data = sessRes.value?.data;
                const list = Array.isArray(data) ? data : data?.sessions || [];
                setSessions(Array.isArray(list) ? list : []);
            }
        } finally {
            setLoadingProfile(false);
        }
    }, [isAuthed, rawUsername, user?.avatarUrl]);

    useEffect(() => {
        setUploadsCount(getMyUploads().length);
        loadProfileData();
    }, [loadProfileData]);

    const displayName = profile?.fullName || user?.fullName || rawUsername.replace(/^@/, '') || 'Гость';
    const displayUsername = profile?.username || (rawUsername ? (rawUsername.startsWith('@') ? rawUsername : `@${rawUsername}`) : '');
    const avatarUrl = profile?.avatarUrl || user?.avatarUrl || '/1.png';

    const openEdit = () => {
        setForm({
            fullName: profile?.fullName || user?.fullName || rawUsername.replace(/^@/, '') || '',
            bio: profile?.bio || '',
            socialTg: profile?.socialTg || '',
            socialGh: profile?.socialGh || '',
            avatarUrl: profile?.avatarUrl || user?.avatarUrl || '',
        });
        setEditOpen(true);
    };

    const uploadImageFile = async (file) => {
        if (!file) return;
        if (!file.type.startsWith('image/') && !/\.(png|jpe?g|webp|gif|heic)$/i.test(file.name)) {
            setSnack('Выберите изображение (PNG, JPG, WebP)');
            return;
        }
        setUploadingAvatar(true);
        try {
            const fd = new FormData();
            fd.append('file', file);
            const res = await api.post('/upload/image', fd, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            const savedName = res.data?.files?.[0]?.savedName;
            if (!savedName) throw new Error('Файл не сохранён');
            const fullUrl = `https://atomglide.of.by/storage/${savedName}`;
            setForm((prev) => ({
                ...prev,
                avatarUrl: fullUrl,
            }));
            setSnack('Аватар загружен');
        } catch (err) {
            setSnack(err?.response?.data?.error || 'Не удалось загрузить изображение');
        } finally {
            setUploadingAvatar(false);
        }
    };

    const handleSaveProfile = async (e) => {
        if (e) e.preventDefault();
        if (saving) return;
        setSaving(true);
        try {
            const payload = {
                fullName: form.fullName.trim(),
                bio: form.bio.trim(),
                socialTg: form.socialTg.trim(),
                socialGh: form.socialGh.trim(),
                avatarUrl: form.avatarUrl.trim(),
            };
            await api.put('/users/profile', payload);
            setProfile((prev) => ({ ...(prev || {}), ...payload }));
            updateAuthUser({
                ...(payload.avatarUrl ? { avatarUrl: payload.avatarUrl } : {}),
                ...(payload.fullName ? { fullName: payload.fullName } : {}),
            });
            setEditOpen(false);
            setSnack('Профиль успешно обновлён');
            loadProfileData();
        } catch (err) {
            setSnack(err?.response?.data?.error || 'Не удалось сохранить профиль');
        } finally {
            setSaving(false);
        }
    };

    const handleRevokeSession = async (sessionId) => {
        if (!sessionId || revokingId) return;
        setRevokingId(sessionId);
        try {
            await api.delete(`/users/sessions/${sessionId}`);
            setSessions((prev) => prev.filter((s) => (s.id ?? s.ID ?? s.sessionId) !== sessionId));
            setSnack('Сессия завершена');
        } catch {
            setSnack('Не удалось завершить сессию');
        } finally {
            setRevokingId(null);
        }
    };

    const statCards = [
        {
            label: 'Избранное',
            value: favorites.length,
            icon: <FavoriteBorderIcon sx={{ fontSize: 21, color: '#ff4f7b' }} />,
            onClick: () => router.push('/favorites'),
        },
        {
            label: 'Плейлисты',
            value: playlistsCount,
            icon: <QueueMusicRoundedIcon sx={{ fontSize: 21, color: '#ffffff' }} />,
            onClick: () => router.push('/playlists'),
        },
        {
            label: 'Мои загрузки',
            value: uploadsCount,
            icon: <CloudUploadRoundedIcon sx={{ fontSize: 21, color: '#ffffff' }} />,
            onClick: () => router.push('/upload'),
        },
    ];

    return (
        <Box
            sx={{
                flexGrow: 1,
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                pt: { xs: 'calc(28px + env(safe-area-inset-top, 0px))', sm: 4 },
                pb: { xs: 8, sm: 8 },
                px: { xs: 3.5, sm: 5 },
                WebkitOverflowScrolling: 'touch',
                '&::-webkit-scrollbar': { display: 'none' },
                scrollbarWidth: 'none',
            }}
        >
            <Box sx={{ maxWidth: 880, width: '100%', mx: 'auto' }}>
                <PageLogo
                    mb={2.5}
                    extra={
                        isAuthed ? (
                            <Button
                                onClick={openEdit}
                                startIcon={<EditRoundedIcon sx={{ fontSize: 15 }} />}
                                sx={{
                                    bgcolor: 'rgba(255,255,255,0.1)',
                                    color: '#fff',
                                    borderRadius: '999px',
                                    px: 2,
                                    py: 0.6,
                                    fontSize: '13px',
                                    fontWeight: 600,
                                    textTransform: 'none',
                                    '&:hover': { bgcolor: 'rgba(255,255,255,0.18)' },
                                }}
                            >
                                Редактировать
                            </Button>
                        ) : null
                    }
                />

                {!isAuthed ? (
                    <Box
                        sx={{
                            py: 8,
                            px: 3,
                            textAlign: 'center',
                            bgcolor: '#141416',
                            border: '1px solid rgba(255,255,255,0.07)',
                            borderRadius: '24px',
                            mt: 2,
                        }}
                    >
                        <PersonRoundedIcon sx={{ fontSize: 56, color: 'rgba(255,255,255,0.22)', mb: 2 }} />
                        <Typography sx={{ color: '#fff', fontSize: '22px', fontWeight: 700, mb: 1 }}>
                            Войдите в Atom ID
                        </Typography>
                        <Typography sx={{ color: '#939393', fontSize: '14.5px', mb: 3.5, fontFamily: SF_FONT }}>
                            Профиль, редактирование аккаунта, избранное и активные сессии доступны после входа
                        </Typography>
                        <Button
                            onClick={requestLogin}
                            variant="contained"
                            disableElevation
                            sx={{
                                bgcolor: '#fff',
                                color: '#000',
                                borderRadius: '999px',
                                px: 4,
                                py: 1.2,
                                fontSize: '15px',
                                fontWeight: 700,
                                textTransform: 'none',
                                '&:hover': { bgcolor: 'rgba(255,255,255,0.86)' },
                            }}
                        >
                            Войти в аккаунт
                        </Button>
                    </Box>
                ) : (
                    <>
                        {/* Карточка профиля без баннера */}
                        <motion.div
                            initial={animate ? { opacity: 0, y: 14 } : false}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                        >
                            <Box
                                sx={{
                                    borderRadius: '24px',
                                    bgcolor: '#141417',
                                    border: '1px solid rgba(255,255,255,0.08)',
                                    p: { xs: 2.75, sm: 4 },
                                    mb: 3,
                                }}
                            >
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 2.25, sm: 3 }, flexWrap: 'wrap' }}>
                                    <Box
                                        sx={{
                                            position: 'relative',
                                            width: { xs: 88, sm: 112 },
                                            height: { xs: 88, sm: 112 },
                                            borderRadius: '50%',
                                            overflow: 'hidden',
                                            border: '2px solid rgba(255,255,255,0.12)',
                                            bgcolor: '#222228',
                                            boxShadow: '0 10px 28px rgba(0,0,0,0.45)',
                                            flexShrink: 0,
                                        }}
                                    >
                                        <TrackCover src={avatarUrl} alt={displayName} sizes="112px" />
                                    </Box>

                                    <Box sx={{ flex: 1, minWidth: 180 }}>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                                            {loadingProfile && !profile ? (
                                                <Skeleton variant="text" width={200} height={42} sx={{ bgcolor: 'rgba(255,255,255,0.08)' }} />
                                            ) : (
                                                <Typography sx={{ color: '#fff', fontSize: { xs: '24px', sm: '32px' }, fontWeight: 800, lineHeight: 1.15 }}>
                                                    {displayName}
                                                </Typography>
                                            )}
                                            {profile?.isVerified && <VerifiedBadge />}
                                        </Box>

                                        {displayUsername && (
                                            <Typography sx={{ color: '#8e8e93', fontSize: '15px', fontWeight: 500, fontFamily: SF_FONT, mt: 0.4 }}>
                                                {displayUsername}
                                            </Typography>
                                        )}

                                        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 1.25 }}>
                                            {profile?.levelStatus && (
                                                <Box
                                                    sx={{
                                                        px: 1.5,
                                                        py: 0.45,
                                                        borderRadius: '999px',
                                                        bgcolor: 'rgba(255,255,255,0.08)',
                                                        border: '1px solid rgba(255,255,255,0.1)',
                                                    }}
                                                >
                                                    <Typography sx={{ fontSize: '12px', fontWeight: 600, color: '#e4e4e7', fontFamily: SF_FONT }}>
                                                        {profile.levelStatus}
                                                    </Typography>
                                                </Box>
                                            )}
                                            {profile?.role && (
                                                <Box
                                                    sx={{
                                                        px: 1.5,
                                                        py: 0.45,
                                                        borderRadius: '999px',
                                                        bgcolor: 'rgba(255,255,255,0.06)',
                                                        border: '1px solid rgba(255,255,255,0.12)',
                                                    }}
                                                >
                                                    <Typography sx={{ fontSize: '12px', fontWeight: 600, color: '#fff', fontFamily: SF_FONT, textTransform: 'uppercase' }}>
                                                        {profile.role}
                                                    </Typography>
                                                </Box>
                                            )}
                                        </Box>
                                    </Box>
                                </Box>

                                {profile?.bio ? (
                                    <Typography sx={{ color: '#d4d4d8', fontSize: '14.5px', fontFamily: SF_FONT, mt: 2.25, lineHeight: 1.55, whiteSpace: 'pre-line' }}>
                                        {profile.bio}
                                    </Typography>
                                ) : !loadingProfile ? (
                                    <Typography
                                        onClick={openEdit}
                                        sx={{
                                            color: '#71717a',
                                            fontSize: '13.5px',
                                            fontFamily: SF_FONT,
                                            mt: 2,
                                            cursor: 'pointer',
                                            '&:hover': { color: '#a1a1aa' },
                                        }}
                                    >
                                        + Добавить описание о себе
                                    </Typography>
                                ) : null}
                            </Box>
                        </motion.div>

                        {/* Статистика */}
                        <Box
                            sx={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(3, 1fr)',
                                gap: { xs: 1.25, sm: 2 },
                                mb: 3,
                            }}
                        >
                            {statCards.map((card, i) => (
                                <motion.div
                                    key={card.label}
                                    initial={animate ? { opacity: 0, y: 12 } : false}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.28, delay: 0.05 * i, ease: [0.22, 1, 0.36, 1] }}
                                >
                                    <Box
                                        onClick={card.onClick}
                                        sx={{
                                            p: { xs: 1.75, sm: 2.25 },
                                            borderRadius: '18px',
                                            bgcolor: '#141417',
                                            border: '1px solid rgba(255,255,255,0.07)',
                                            cursor: 'pointer',
                                            transition: 'background-color 0.2s ease, transform 0.15s ease',
                                            '&:hover': { bgcolor: '#1b1b20', transform: 'translateY(-2px)' },
                                            '&:active': { transform: 'scale(0.98)' },
                                        }}
                                    >
                                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                                            {card.icon}
                                            <Typography sx={{ color: '#fff', fontSize: { xs: '20px', sm: '24px' }, fontWeight: 800 }}>
                                                {card.value}
                                            </Typography>
                                        </Box>
                                        <Typography sx={{ color: '#939393', fontSize: { xs: '12px', sm: '13px' }, fontFamily: SF_FONT }}>
                                            {card.label}
                                        </Typography>
                                    </Box>
                                </motion.div>
                            ))}
                        </Box>

                        {/* Полная информация об аккаунте */}
                        <Box
                            sx={{
                                p: { xs: 2.25, sm: 3 },
                                borderRadius: '20px',
                                bgcolor: '#141417',
                                border: '1px solid rgba(255,255,255,0.07)',
                                mb: 3,
                            }}
                        >
                            <Typography sx={{ color: '#6f6f76', fontSize: '11px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', mb: 1 }}>
                                Информация об аккаунте
                            </Typography>
                            <InfoRow label="Имя" value={displayName} />
                            <InfoRow label="Логин" value={displayUsername} />
                            <InfoRow label="Статус" value={profile?.levelStatus || 'Участник AtomGlide'} />
                            <InfoRow label="Роль" value={profile?.role || 'user'} />
                            <InfoRow label="Верификация" value={profile?.isVerified ? 'Подтверждён' : 'Базовый аккаунт'} />
                            <InfoRow label="Дата регистрации" value={formatJoinDate(profile?.createdAt)} />
                            <InfoRow label="Прослушано недавно" value={`${recentlyPlayed?.length || 0} трек(ов)`} />
                            <InfoRow
                                label="Telegram"
                                value={profile?.socialTg || 'Не указан'}
                                href={profile?.socialTg ? normalizeSocialLink(profile.socialTg, 'tg') : ''}
                            />
                            <InfoRow
                                label="GitHub"
                                value={profile?.socialGh || 'Не указан'}
                                href={profile?.socialGh ? normalizeSocialLink(profile.socialGh, 'gh') : ''}
                            />
                        </Box>

                        {/* Активные сессии */}
                        {sessions.length > 0 && (
                            <Box
                                sx={{
                                    p: { xs: 2.25, sm: 3 },
                                    borderRadius: '20px',
                                    bgcolor: '#141417',
                                    border: '1px solid rgba(255,255,255,0.07)',
                                    mb: 3,
                                }}
                            >
                                <Typography sx={{ color: '#6f6f76', fontSize: '11px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', mb: 1.5 }}>
                                    Активные сессии ({sessions.length})
                                </Typography>
                                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                                    {sessions.map((s, idx) => {
                                        const sid = s.id ?? s.ID ?? s.sessionId ?? idx;
                                        const ua = s.userAgent ?? s.USER_AGENT ?? s.device ?? 'Устройство AtomGlide';
                                        const ip = s.ip ?? s.IP ?? s.ipAddress ?? '';
                                        const created = s.createdAt ?? s.CREATED_AT ?? '';
                                        return (
                                            <Box
                                                key={sid}
                                                sx={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'space-between',
                                                    gap: 1.5,
                                                    p: 1.5,
                                                    borderRadius: '14px',
                                                    bgcolor: 'rgba(255,255,255,0.03)',
                                                }}
                                            >
                                                <Box sx={{ minWidth: 0, flex: 1 }}>
                                                    <Typography noWrap sx={{ color: '#fff', fontSize: '13.5px', fontWeight: 600, fontFamily: SF_FONT }}>
                                                        {ua}
                                                    </Typography>
                                                    <Typography noWrap sx={{ color: '#8e8e93', fontSize: '12px', fontFamily: SF_FONT, mt: 0.25 }}>
                                                        {[ip, created ? formatJoinDate(created) : ''].filter(Boolean).join(' · ') || 'Активна'}
                                                    </Typography>
                                                </Box>
                                                {(s.id ?? s.ID ?? s.sessionId) != null && (
                                                    <IconButton
                                                        size="small"
                                                        disabled={revokingId === sid}
                                                        onClick={() => handleRevokeSession(sid)}
                                                        title="Завершить сессию"
                                                        sx={{ color: '#a1a1aa', '&:hover': { color: '#ff6b6b', bgcolor: 'rgba(255,107,107,0.1)' } }}
                                                    >
                                                        <DeleteOutlineRoundedIcon sx={{ fontSize: 18 }} />
                                                    </IconButton>
                                                )}
                                            </Box>
                                        );
                                    })}
                                </Box>
                            </Box>
                        )}

                        {/* Быстрые действия */}
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
                            <Box
                                sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 2,
                                    px: 2.5,
                                    py: 2,
                                    borderRadius: '16px',
                                    bgcolor: '#141417',
                                    border: '1px solid rgba(255,255,255,0.06)',
                                }}
                            >
                                <HeadphonesRoundedIcon sx={{ fontSize: 22, color: 'rgba(255,255,255,0.55)' }} />
                                <Box sx={{ flex: 1, minWidth: 0 }}>
                                    <Typography sx={{ color: '#fff', fontSize: '15px', fontWeight: 600 }}>Сейчас играет</Typography>
                                    <Typography noWrap sx={{ color: currentTrack ? '#939393' : 'rgba(147,147,147,0.6)', fontSize: '13px', fontFamily: SF_FONT }}>
                                        {currentTrack ? `${currentTrack.title} — ${currentTrack.author}` : 'Ничего не воспроизводится'}
                                    </Typography>
                                </Box>
                            </Box>

                            <Box
                                onClick={() => router.push('/settings')}
                                sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 2,
                                    px: 2.5,
                                    py: 2,
                                    borderRadius: '16px',
                                    cursor: 'pointer',
                                    bgcolor: '#141417',
                                    border: '1px solid rgba(255,255,255,0.06)',
                                    '&:hover': { bgcolor: '#1b1b20' },
                                }}
                            >
                                <SettingsRoundedIcon sx={{ fontSize: 22, color: 'rgba(255,255,255,0.55)' }} />
                                <Box sx={{ flex: 1, minWidth: 0 }}>
                                    <Typography sx={{ color: '#fff', fontSize: '15px', fontWeight: 600 }}>Настройки</Typography>
                                    <Typography sx={{ color: '#939393', fontSize: '13px', fontFamily: SF_FONT }}>
                                        Эквалайзер, таймер сна, звук кликов и интерфейс
                                    </Typography>
                                </Box>
                                <ChevronRightRoundedIcon sx={{ fontSize: 18, color: '#6f6f76' }} />
                            </Box>

                            <Box
                                onClick={() => logout()}
                                sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 2,
                                    px: 2.5,
                                    py: 2,
                                    borderRadius: '16px',
                                    cursor: 'pointer',
                                    bgcolor: 'rgba(244, 67, 54, 0.08)',
                                    border: '1px solid rgba(244, 67, 54, 0.2)',
                                    '&:hover': { bgcolor: 'rgba(244, 67, 54, 0.14)' },
                                }}
                            >
                                <LogoutRoundedIcon sx={{ fontSize: 22, color: '#ff6b6b' }} />
                                <Box sx={{ flex: 1 }}>
                                    <Typography sx={{ color: '#ff8a80', fontSize: '15px', fontWeight: 600 }}>Выйти из аккаунта</Typography>
                                </Box>
                            </Box>
                        </Box>
                    </>
                )}
            </Box>

            {/* Диалог редактирования профиля */}
            <Dialog
                open={editOpen}
                onClose={() => !saving && setEditOpen(false)}
                maxWidth="sm"
                fullWidth
                slotProps={{
                    paper: {
                        sx: {
                            bgcolor: '#141417',
                            backgroundImage: 'none',
                            border: '1px solid rgba(255,255,255,0.1)',
                            borderRadius: '24px',
                            color: '#fff',
                            m: { xs: 1.5, sm: 3 },
                            maxHeight: '90dvh',
                        },
                    },
                }}
            >
                <Box component="form" onSubmit={handleSaveProfile} sx={{ p: { xs: 2.5, sm: 3.5 }, overflowY: 'auto' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2.5 }}>
                        <Typography sx={{ fontSize: '20px', fontWeight: 700 }}>
                            Редактировать профиль
                        </Typography>
                        <IconButton onClick={() => !saving && setEditOpen(false)} sx={{ color: '#9ca3af', '&:hover': { color: '#fff' } }}>
                            <CloseRoundedIcon sx={{ fontSize: 20 }} />
                        </IconButton>
                    </Box>

                    <input
                        ref={avatarInputRef}
                        type="file"
                        accept="image/*"
                        style={{ display: 'none' }}
                        onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) uploadImageFile(f);
                            e.target.value = '';
                        }}
                    />

                    {/* Превью и загрузка аватара */}
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3, flexWrap: 'wrap' }}>
                        <Box
                            sx={{
                                width: 68,
                                height: 68,
                                borderRadius: '50%',
                                overflow: 'hidden',
                                bgcolor: '#232329',
                                border: '2px solid rgba(255,255,255,0.15)',
                                flexShrink: 0,
                                position: 'relative',
                            }}
                        >
                            <TrackCover src={form.avatarUrl || '/1.png'} alt="Аватар" sizes="68px" />
                        </Box>
                        <Button
                            type="button"
                            disabled={uploadingAvatar}
                            onClick={() => avatarInputRef.current?.click()}
                            startIcon={uploadingAvatar ? <CircularProgress size={14} color="inherit" /> : <ImageRoundedIcon sx={{ fontSize: 16 }} />}
                            sx={{
                                bgcolor: 'rgba(255,255,255,0.1)',
                                color: '#fff',
                                borderRadius: '12px',
                                px: 2,
                                py: 0.9,
                                fontSize: '13px',
                                fontWeight: 600,
                                textTransform: 'none',
                                '&:hover': { bgcolor: 'rgba(255,255,255,0.18)' },
                            }}
                        >
                            Загрузить аватар
                        </Button>
                    </Box>

                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <Box>
                            <Typography sx={{ fontSize: '12.5px', fontWeight: 600, color: '#a1a1aa', mb: 0.75 }}>
                                Имя
                            </Typography>
                            <TextField
                                fullWidth
                                placeholder="Ваше имя"
                                value={form.fullName}
                                onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value.slice(0, 100) }))}
                                sx={editFieldSx}
                            />
                        </Box>

                        <Box>
                            <Typography sx={{ fontSize: '12.5px', fontWeight: 600, color: '#a1a1aa', mb: 0.75 }}>
                                О себе
                            </Typography>
                            <TextField
                                fullWidth
                                multiline
                                rows={3}
                                placeholder="Расскажите о себе и любимой музыке"
                                value={form.bio}
                                onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value.slice(0, 2000) }))}
                                sx={editFieldSx}
                            />
                        </Box>

                        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
                            <Box>
                                <Typography sx={{ fontSize: '12.5px', fontWeight: 600, color: '#a1a1aa', mb: 0.75 }}>
                                    Telegram
                                </Typography>
                                <TextField
                                    fullWidth
                                    placeholder="@username или ссылка"
                                    value={form.socialTg}
                                    onChange={(e) => setForm((p) => ({ ...p, socialTg: e.target.value.slice(0, 500) }))}
                                    sx={editFieldSx}
                                />
                            </Box>
                            <Box>
                                <Typography sx={{ fontSize: '12.5px', fontWeight: 600, color: '#a1a1aa', mb: 0.75 }}>
                                    GitHub
                                </Typography>
                                <TextField
                                    fullWidth
                                    placeholder="username или ссылка"
                                    value={form.socialGh}
                                    onChange={(e) => setForm((p) => ({ ...p, socialGh: e.target.value.slice(0, 500) }))}
                                    sx={editFieldSx}
                                />
                            </Box>
                        </Box>

                        <Box>
                            <Typography sx={{ fontSize: '12.5px', fontWeight: 600, color: '#a1a1aa', mb: 0.75 }}>
                                Ссылка на аватар (https://...)
                            </Typography>
                            <TextField
                                fullWidth
                                placeholder="https://..."
                                value={form.avatarUrl}
                                onChange={(e) => setForm((p) => ({ ...p, avatarUrl: e.target.value }))}
                                sx={editFieldSx}
                            />
                        </Box>
                    </Box>

                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1.5, mt: 3.5 }}>
                        <Button
                            type="button"
                            disabled={saving}
                            onClick={() => setEditOpen(false)}
                            sx={{
                                color: '#a1a1aa',
                                textTransform: 'none',
                                fontSize: '14px',
                                borderRadius: '12px',
                                px: 2.5,
                                '&:hover': { color: '#fff', bgcolor: 'rgba(255,255,255,0.06)' },
                            }}
                        >
                            Отмена
                        </Button>
                        <Button
                            type="submit"
                            variant="contained"
                            disabled={saving || uploadingAvatar}
                            disableElevation
                            sx={{
                                bgcolor: '#fff',
                                color: '#000',
                                textTransform: 'none',
                                fontSize: '14.5px',
                                fontWeight: 700,
                                borderRadius: '12px',
                                px: 3,
                                minHeight: 44,
                                '&:hover': { bgcolor: '#e5e5e5' },
                                '&:disabled': { bgcolor: 'rgba(255,255,255,0.4)', color: '#000' },
                            }}
                        >
                            {saving ? <CircularProgress size={20} sx={{ color: '#000' }} /> : 'Сохранить'}
                        </Button>
                    </Box>
                </Box>
            </Dialog>

            <Snackbar
                open={Boolean(snack)}
                autoHideDuration={2500}
                onClose={() => setSnack('')}
                message={snack}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
                sx={{ '& .MuiSnackbarContent-root': { bgcolor: '#1c1c20', color: '#fff', fontSize: '13.5px', borderRadius: '12px' } }}
            />
        </Box>
    );
}
