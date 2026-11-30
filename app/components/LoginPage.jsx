"use client";
import { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import { useRouter } from 'next/navigation';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
    const router = useRouter();
    const { login } = useAuth();
    const [identifier, setIdentifier] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    const submit = async (e) => {
        if (e) {
            e.preventDefault();
            e.stopPropagation();
        }

        if (busy) return;

        if (!identifier.trim() || !password) {
            setError('Укажите логин и пароль');
            return;
        }

        setBusy(true);
        setError('');
        try {
            await login(identifier.trim(), password);
            router.replace('/');
        } catch (err) {
            setError(err?.response?.data?.error || 'Не удалось войти');
            setBusy(false);
        }
    };

    return (
        <Box
            sx={{
                height: '100%',
                minHeight: '100%',
                width: '100%',
                bgcolor: '#111111',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                p: { xs: 0, sm: 3 },
                overflowY: 'auto',
                WebkitOverflowScrolling: 'touch',
                '&::-webkit-scrollbar': { display: 'none' },
                scrollbarWidth: 'none',
            }}
        >
            <Box
                component="form"
                onSubmit={submit}
                noValidate
                sx={{
                    width: '100%',
                    maxWidth: { xs: '100%', sm: 480 },
                    minHeight: { xs: '100%', sm: 'auto' },
                    bgcolor: '#1b1b1b',
                    borderRadius: { xs: 0, sm: '24px' },
                    px: { xs: 3.5, sm: 6 },
                    pt: { xs: 5, sm: 6 },
                    pb: { xs: 'calc(32px + env(safe-area-inset-bottom, 0px))', sm: 5 },
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: { xs: 'center', sm: 'flex-start' },
                    boxShadow: { xs: 'none', sm: '0 24px 64px rgba(0,0,0,0.45)' },
                }}
            >
                {/* Brand header */}
                <Box
                    onClick={() => router.push('/')}
                    sx={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 1.25,
                        mb: 5,
                        cursor: 'pointer',
                        width: 'fit-content',
                        '&:hover': { opacity: 0.85 },
                        transition: 'opacity 0.15s ease',
                    }}
          >
            <Box
                component="img"
                src="https://music.atomglide.com/7.png"
                alt="AtomGlide Music"
                sx={{
                    width: 34,
                    height: 34,
                    objectFit: 'contain',
                    display: 'block',
                    flexShrink: 0,
                }}
            />
                    <Typography
                        sx={{
                            color: '#ffffff',
                            fontSize: '20px',
                            fontWeight: 500,
                            letterSpacing: '-0.02em',
                lineHeight: 1,
                            mt:0.2,
                        }}
                    >
                        AtomGlide Music
                    </Typography>

                </Box>

                {/* Title */}
                <Typography
                    sx={{
                        color: '#ffffff',
                        fontSize: '28px',
                        fontWeight: 600,
                        letterSpacing: '-0.02em',
                        lineHeight: 1.15,
                    }}
                >
                    Atom ID
                </Typography>
                <Typography
                    sx={{
                        color: 'rgba(255,255,255,0.68)',
                        fontSize: '13.5px',
                        fontWeight: 400,
                        mt: 0.75,
                        mb: 3,
                    }}
                >
                    Войдите в медиатеку AtomGlide Music
                </Typography>

                {/* Inputs */}
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                    <Box
                        component="input"
                        className="sf-pro"
                        type="text"
                        value={identifier}
                        onChange={(e) => setIdentifier(e.target.value)}
                        placeholder="Логин или email"
                        autoComplete="username"
                        sx={{
                            width: '100%',
                            height: 46,
                            px: 1.75,
                            bgcolor: '#2c2c2c',
                            color: '#ffffff',
                            border: '1px solid transparent',
                            borderRadius: '10px',
                            fontSize: '14px',
                            fontFamily: 'var(--font-sf-rounded)',
                            outline: 'none',
                            transition: 'background-color 0.15s ease, border-color 0.15s ease',
                            '&::placeholder': {
                                color: '#8e8e93',
                                opacity: 1,
                            },
                            '&:hover': {
                                bgcolor: '#323232',
                            },
                            '&:focus': {
                                bgcolor: '#2f2f2f',
                                borderColor: 'rgba(255,255,255,0.22)',
                            },
                            '&:-webkit-autofill': {
                                WebkitBoxShadow: '0 0 0 100px #2c2c2c inset',
                                WebkitTextFillColor: '#ffffff',
                            },
                        }}
                    />

                    <Box sx={{ position: 'relative', width: '100%' }}>
                        <Box
                            component="input"
                            className="sf-pro"
                            type={showPassword ? 'text' : 'password'}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Пароль"
                            autoComplete="current-password"
                            sx={{
                                width: '100%',
                                height: 46,
                                pl: 1.75,
                                pr: 5.5,
                                bgcolor: '#2c2c2c',
                                color: '#ffffff',
                                border: '1px solid transparent',
                                borderRadius: '10px',
                                fontSize: '14px',
                                fontFamily: 'var(--font-sf-rounded)',
                                outline: 'none',
                                transition: 'background-color 0.15s ease, border-color 0.15s ease',
                                '&::placeholder': {
                                    color: '#8e8e93',
                                    opacity: 1,
                                },
                                '&:hover': {
                                    bgcolor: '#323232',
                                },
                                '&:focus': {
                                    bgcolor: '#2f2f2f',
                                    borderColor: 'rgba(255,255,255,0.22)',
                                },
                                '&:-webkit-autofill': {
                                    WebkitBoxShadow: '0 0 0 100px #2c2c2c inset',
                                    WebkitTextFillColor: '#ffffff',
                                },
                            }}
                        />
                        <Box
                            component="button"
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            aria-label={showPassword ? 'Скрыть пароль' : 'Показать пароль'}
                            sx={{
                                position: 'absolute',
                                right: 12,
                                top: '50%',
                                transform: 'translateY(-50%)',
                                background: 'none',
                                border: 'none',
                                p: 0.5,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: 'rgba(255,255,255,0.65)',
                                cursor: 'pointer',
                                '&:hover': { color: '#ffffff' },
                            }}
                        >
                            {showPassword ? (
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z" />
                                    <circle cx="12" cy="12" r="2.5" />
                                </svg>
                            ) : (
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M3 10.5c2.2 3.2 5.3 4.8 9 4.8s6.8-1.6 9-4.8" />
                                    <path d="m6.5 14-1.5 2.5" />
                                    <path d="m12 15.5v3" />
                                    <path d="m17.5 14 1.5 2.5" />
                                </svg>
                            )}
                        </Box>
                    </Box>
                </Box>

                <Box sx={{ height: 20 }} />

                {error ? (
                    <Typography sx={{ color: '#ff6b6b', fontSize: '13px', mb: 1.5 }}>
                        {error}
                    </Typography>
                ) : null}

                {/* Submit button */}
                <Button
                    type="submit"
                    variant="contained"
                    disabled={busy}
                    disableElevation
                    sx={{
                        width: '100%',
                        height: 46,
                        bgcolor: '#ffffff',
                        color: '#111111',
                        borderRadius: '10px',
                        fontSize: '14.5px',
                        fontWeight: 600,
                        textTransform: 'none',
                        '&:hover': { bgcolor: '#e6e6e6' },
                        '&:disabled': {
                            bgcolor: 'rgba(255,255,255,0.45)',
                            color: 'rgba(17,17,17,0.65)',
                        },
                    }}
                >
                    {busy ? 'Входим…' : 'Войти'}
                </Button>

                {/* Register link */}
                <Box
                    sx={{
                        mt: 2.25,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 0.75,
                        flexWrap: 'wrap',
                    }}
                >
                    <Typography sx={{ color: 'rgba(255,255,255,0.52)', fontSize: '12.5px' }}>
                        Нет аккаунта?
                    </Typography>
                    <Typography
                        component="button"
                        type="button"
                        onClick={() => router.push('/regist')}
                        sx={{
                            background: 'none',
                            border: 'none',
                            p: 0,
                            color: '#3b82f6',
                            fontSize: '12.5px',
                            fontWeight: 500,
                            textDecoration: 'underline',
                            textUnderlineOffset: '3px',
                            cursor: 'pointer',
                            '&:hover': { color: '#60a5fa' },
                        }}
                    >
                        Создать Atom ID
                    </Typography>
                </Box>
            </Box>
        </Box>
    );
}
