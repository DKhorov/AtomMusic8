"use client";

import React, { useState } from 'react';
import {
    Box,
    Button,
    Typography,
    TextField,
    CircularProgress,
    Switch,
    InputAdornment,
    IconButton,
    LinearProgress,
    Collapse,
} from '@mui/material';
import { useRouter } from 'next/navigation';
import { ArrowBackRoundedIcon } from './icons';
import { api } from '../lib/axios';
import { setAuthSession } from '../lib/auth';

const STEPS = [
    { id: 'profile', label: 'Профиль', title: 'Как тебя зовут?', subtitle: 'Это имя будут видеть другие пользователи.' },
    { id: 'security', label: 'Почта и пароль', title: 'Почта и пароль', subtitle: 'На почту придёт код подтверждения.' },
    { id: 'verify', label: 'Код из письма', title: 'Введи код из письма', subtitle: 'Мы отправили 6 цифр на твою почту.' },
    { id: 'done', label: 'Готово', title: 'Аккаунт создан!', subtitle: 'Добро пожаловать в Atom Music · AtomGlide.' },
];

const BENZIN_FONT = "var(--font-benzin), 'Benzin', sans-serif";
const SF_PRO_FONT = "var(--font-sf-rounded), 'SF Pro Rounded', -apple-system, BlinkMacSystemFont, sans-serif";

const inputStyles = {
    fontFamily: SF_PRO_FONT,
    '& .MuiOutlinedInput-root': {
        backgroundColor: '#121212',
        borderRadius: '14px',
        fontSize: '16px', // >=16px чтобы iPhone не зумил экран при фокусе
        fontFamily: SF_PRO_FONT,
        color: '#fff',
        minHeight: '54px',
        '& fieldset': { borderColor: '#262626' },
        '&:hover fieldset': { borderColor: '#52525B' },
        '&.Mui-focused fieldset': { borderColor: '#fff', borderWidth: '1.5px' },
    },
    '& .MuiInputBase-input': {
        fontSize: '16px',
        fontFamily: SF_PRO_FONT,
    },
    '& .MuiInputBase-input::placeholder': {
        color: '#6B7280',
        fontFamily: SF_PRO_FONT,
        opacity: 1,
    },
    '& input:-webkit-autofill': {
        WebkitBoxShadow: '0 0 0 100px #121212 inset',
        WebkitTextFillColor: '#fff',
    },
};

const bwSwitchStyles = {
    width: 52,
    height: 32,
    padding: 0,
    flexShrink: 0,
    '& .MuiSwitch-switchBase': {
        padding: '4px',
        '&.Mui-checked': {
            transform: 'translateX(20px)',
            color: '#000',
            '& + .MuiSwitch-track': {
                backgroundColor: '#fff',
                opacity: 1,
                border: 0,
            },
        },
    },
    '& .MuiSwitch-thumb': {
        width: 24,
        height: 24,
        backgroundColor: '#fff',
    },
    '& .MuiSwitch-track': {
        borderRadius: 16,
        backgroundColor: '#333',
        opacity: 1,
    },
};

const isValidEmail = (val) => /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(val.trim());

export default function RegisterPage() {
    const router = useRouter();
    const [step, setStep] = useState(0);

    const [name, setName] = useState('');
    const [username, setUsername] = useState('');
    const [bio, setBio] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [agreed, setAgreed] = useState(false);
    const [showRules, setShowRules] = useState(false);
    const [code, setCode] = useState('');

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [info, setInfo] = useState('');

    const currentStep = STEPS[step];
    const progressValue = ((step + 1) / STEPS.length) * 100;

    const handleUsernameChange = (e) => {
        let val = e.target.value.replace(/[^a-zA-Z0-9_@]/g, '');
        if (val === '' || val === '@') {
            setUsername('');
            return;
        }
        if (!val.startsWith('@')) {
            val = '@' + val.replace(/@/g, '');
        } else {
            val = '@' + val.slice(1).replace(/@/g, '');
        }
        setUsername(val.slice(0, 33));
        if (error) setError('');
    };

    const submitRegister = async () => {
        setLoading(true);
        setError('');
        setInfo('');
        try {
            await api.post('/auth/register', {
                name: name.trim(),
                email: email.trim(),
                username: username.trim(),
                password,
                bio: bio.trim(),
            });
            setInfo(`Код отправлен на ${email.trim()}`);
            setStep(2);
        } catch (err) {
            const msg =
                err?.response?.data?.error ||
                (typeof err?.response?.data === 'string' ? err.response.data : null) ||
                'Не удалось зарегистрироваться. Проверь данные и попробуй снова.';
            setError(msg);
        } finally {
            setLoading(false);
        }
    };

    const submitVerifyCode = async () => {
        setLoading(true);
        setError('');
        try {
            const res = await api.post('/auth/verify-email', {
                email: email.trim(),
                code: code.trim(),
            });
            if (res.data?.accessToken || res.data?.refreshToken) {
                setAuthSession(res.data);
            }
            setStep(3);
        } catch (err) {
            const msg =
                err?.response?.data?.error ||
                (typeof err?.response?.data === 'string' ? err.response.data : null) ||
                'Неверный код. Проверь цифры и попробуй ещё раз.';
            setError(msg);
        } finally {
            setLoading(false);
        }
    };

    const handleNext = async (e) => {
        if (e) e.preventDefault();
        if (loading) return;
        setError('');

        if (currentStep.id === 'profile') {
            if (name.trim().length < 2) {
                setError('Напиши своё имя (хотя бы 2 буквы).');
                return;
            }
            const cleanUsername = username.replace(/^@/, '').trim();
            if (cleanUsername.length < 3) {
                setError('Придумай логин — минимум 3 английские буквы или цифры.');
                return;
            }
            setStep(1);
            return;
        }

        if (currentStep.id === 'security') {
            if (!isValidEmail(email)) {
                setError('Введи нормальную почту, например: name@gmail.com');
                return;
            }
            if (password.length < 6) {
                setError('Пароль должен быть не короче 6 символов.');
                return;
            }
            if (!agreed) {
                setError('Включи переключатель «Я принимаю правила сервиса».');
                return;
            }
            await submitRegister();
            return;
        }

        if (currentStep.id === 'verify') {
            if (code.trim().length !== 6) {
                setError('Введи все 6 цифр из письма.');
                return;
            }
            await submitVerifyCode();
        }
    };

    const handlePrev = () => {
        if (loading || step === 0 || currentStep.id === 'done') return;
        setError('');
        setInfo('');
        setStep((s) => Math.max(0, s - 1));
    };

    return (
        <Box
            sx={{
                flexGrow: 1,
                height: '100%',
                minHeight: '100%',
                overflowY: 'auto',
                WebkitOverflowScrolling: 'touch',
                overscrollBehaviorY: 'contain',
                bgcolor: { xs: '#0C0C0C', sm: '#000' },
                color: '#fff',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: { xs: 'flex-start', sm: 'center' },
                px: { xs: 0, sm: 3 },
                py: { xs: 0, sm: 4 },
                backgroundImage: {
                    xs: 'none',
                    sm: 'linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)',
                },
                backgroundSize: '30px 30px',
            }}
        >
            <Box
                sx={{
                    width: '100%',
                    maxWidth: { xs: '100%', sm: 580 },
                    minHeight: { xs: '100%', sm: 'auto' },
                    display: 'flex',
                    flexDirection: 'column',
                }}
            >
                {/* Верхняя навигация */}
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        mb: { xs: 0, sm: 1.5 },
                        px: { xs: 2.5, sm: 0 },
                        pt: { xs: 'calc(14px + env(safe-area-inset-top, 0px))', sm: 0 },
                        pb: { xs: 1.5, sm: 0 },
                        bgcolor: { xs: '#121212', sm: 'transparent' },
                        borderBottom: { xs: '1px solid #1e1e1e', sm: 'none' },
                    }}
                >
                    <Button
                        type="button"
                        onClick={() => router.push('/login')}
                        startIcon={<ArrowBackRoundedIcon />}
                        sx={{
                            color: '#a0a0a0',
                            textTransform: 'none',
                            fontSize: '15px',
                            fontWeight: 500,
                            fontFamily: SF_PRO_FONT,
                            px: 1,
                            minHeight: 42,
                            '&:hover': { color: '#fff', bgcolor: 'rgba(255,255,255,0.06)' },
                        }}
                    >
                        Ко входу
                    </Button>
                    <Typography sx={{ color: '#9ca3af', fontSize: '13.5px', fontWeight: 600, fontFamily: SF_PRO_FONT }}>
                        Шаг {step + 1} из {STEPS.length}
                    </Typography>
                </Box>

                {/* Карточка регистрации */}
                <Box
                    component="form"
                    onSubmit={handleNext}
                    noValidate
                    sx={{
                        bgcolor: '#0C0C0C',
                        border: { xs: 'none', sm: '1px solid #232323' },
                        borderRadius: { xs: 0, sm: '24px' },
                        boxShadow: { xs: 'none', sm: '0 20px 56px rgba(0,0,0,0.8)' },
                        overflow: { xs: 'visible', sm: 'hidden' },
                        flex: { xs: 1, sm: 'none' },
                        display: 'flex',
                        flexDirection: 'column',
                    }}
                >
                    {/* Шапка с логотипом и прогресс-баром */}
                    <Box sx={{ bgcolor: '#121212', px: { xs: 3, sm: 4.5 }, pt: { xs: 3, sm: 3.5 }, pb: 3, borderBottom: '1px solid #232323' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2.25 }}>
                            <img src="/7.png" alt="AtomGlide Music" style={{ width: 34, height: 34, objectFit: 'contain' }} />
                            <Box>
                                <Typography sx={{ fontWeight: 800, fontSize: { xs: '20px', sm: '21px' }, lineHeight: 1.2, fontFamily: BENZIN_FONT }}>
                                    Создать Atom ID
                                </Typography>
                                <Typography sx={{ color: '#9ca3af', fontSize: '13.5px', fontFamily: SF_PRO_FONT }}>
                                    {currentStep.label}
                                </Typography>
                            </Box>
                        </Box>

                        <LinearProgress
                            variant="determinate"
                            value={progressValue}
                            sx={{
                                height: 6,
                                borderRadius: 3,
                                bgcolor: '#232323',
                                '& .MuiLinearProgress-bar': {
                                    bgcolor: '#fff',
                                    borderRadius: 3,
                                    transition: 'transform 0.3s ease',
                                },
                            }}
                        />
                    </Box>

                    {/* Контент шага */}
                    <Box sx={{ px: { xs: 3, sm: 4.5 }, pt: { xs: 3.5, sm: 4.5 }, pb: { xs: 4, sm: 4.5 }, display: 'flex', flexDirection: 'column', gap: { xs: 3, sm: 2.5 }, flex: 1 }}>
                        {currentStep.id !== 'done' && (
                            <Box>
                                <Typography sx={{ fontSize: { xs: '21px', sm: '24px' }, fontWeight: 700, mb: 0.5, fontFamily: BENZIN_FONT }}>
                                    {currentStep.title}
                                </Typography>
                                <Typography sx={{ fontSize: '14.5px', color: '#A1A1AA', lineHeight: 1.45, fontFamily: SF_PRO_FONT }}>
                                    {currentStep.subtitle}
                                </Typography>
                            </Box>
                        )}

                        {currentStep.id === 'profile' && (
                            <>
                                <Box>
                                    <Typography sx={{ fontSize: '13px', fontWeight: 600, color: '#D4D4D8', mb: 0.75 }}>
                                        1. Твоё имя
                                    </Typography>
                                    <TextField
                                        fullWidth
                                        placeholder="Например: Дима"
                                        value={name}
                                        onChange={(e) => {
                                            setName(e.target.value);
                                            if (error) setError('');
                                        }}
                                        autoComplete="name"
                                        sx={inputStyles}
                                    />
                                </Box>

                                <Box>
                                    <Typography sx={{ fontSize: '13px', fontWeight: 600, color: '#D4D4D8', mb: 0.75 }}>
                                        2. Логин (для входа и ссылки)
                                    </Typography>
                                    <TextField
                                        fullWidth
                                        placeholder="@dmitry"
                                        value={username}
                                        onChange={handleUsernameChange}
                                        autoComplete="username"
                                        slotProps={{
                                            htmlInput: {
                                                autoCapitalize: 'none',
                                                autoCorrect: 'off',
                                                spellCheck: false,
                                            },
                                        }}
                                        sx={inputStyles}
                                    />
                                    <Typography sx={{ fontSize: '12px', color: '#71717A', mt: 0.75 }}>
                                        Только английские буквы, цифры и «_». Знак @ добавится сам.
                                    </Typography>
                                </Box>

                                <Box>
                                    <Typography sx={{ fontSize: '13px', fontWeight: 600, color: '#D4D4D8', mb: 0.75 }}>
                                        3. О себе <span style={{ color: '#71717A', fontWeight: 400 }}>(необязательно)</span>
                                    </Typography>
                                    <TextField
                                        fullWidth
                                        multiline
                                        rows={2}
                                        placeholder="Любимая музыка или пара слов о себе"
                                        value={bio}
                                        onChange={(e) => setBio(e.target.value)}
                                        sx={inputStyles}
                                    />
                                </Box>
                            </>
                        )}

                        {currentStep.id === 'security' && (
                            <>
                                <Box>
                                    <Typography sx={{ fontSize: '13px', fontWeight: 600, color: '#D4D4D8', mb: 0.75 }}>
                                        Электронная почта
                                    </Typography>
                                    <TextField
                                        fullWidth
                                        type="email"
                                        placeholder="name@gmail.com"
                                        value={email}
                                        onChange={(e) => {
                                            setEmail(e.target.value);
                                            if (error) setError('');
                                        }}
                                        autoComplete="email"
                                        slotProps={{
                                            htmlInput: {
                                                inputMode: 'email',
                                                autoCapitalize: 'none',
                                                autoCorrect: 'off',
                                            },
                                        }}
                                        sx={inputStyles}
                                    />
                                </Box>

                                <Box>
                                    <Typography sx={{ fontSize: '13px', fontWeight: 600, color: '#D4D4D8', mb: 0.75 }}>
                                        Пароль (минимум 6 символов)
                                    </Typography>
                                    <TextField
                                        fullWidth
                                        type={showPassword ? 'text' : 'password'}
                                        placeholder="Придумай пароль"
                                        value={password}
                                        onChange={(e) => {
                                            setPassword(e.target.value);
                                            if (error) setError('');
                                        }}
                                        autoComplete="new-password"
                                        sx={inputStyles}
                                        slotProps={{
                                            input: {
                                                endAdornment: (
                                                    <InputAdornment position="end">
                                                        <IconButton
                                                            type="button"
                                                            onClick={() => setShowPassword((v) => !v)}
                                                            edge="end"
                                                            aria-label="Показать пароль"
                                                            sx={{ color: '#A1A1AA', fontSize: '13px', px: 1.2 }}
                                                        >
                                                            {showPassword ? 'Скрыть' : 'Показать'}
                                                        </IconButton>
                                                    </InputAdornment>
                                                ),
                                            },
                                        }}
                                    />
                                </Box>

                                <Box
                                    onClick={() => {
                                        setAgreed((v) => !v);
                                        if (error) setError('');
                                    }}
                                    sx={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 1.5,
                                        p: 1.75,
                                        bgcolor: '#141414',
                                        borderRadius: '14px',
                                        border: agreed ? '1px solid #fff' : '1px solid #262626',
                                        cursor: 'pointer',
                                        userSelect: 'none',
                                    }}
                                >
                                    <Switch
                                        checked={agreed}
                                        onChange={(e) => setAgreed(e.target.checked)}
                                        onClick={(e) => e.stopPropagation()}
                                        sx={bwSwitchStyles}
                                    />
                                    <Box sx={{ flex: 1 }}>
                                        <Typography sx={{ fontWeight: 600, fontSize: '14px', lineHeight: 1.3 }}>
                                            Я принимаю правила сервиса
                                        </Typography>
                                        <Typography
                                            component="button"
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setShowRules((v) => !v);
                                            }}
                                            sx={{
                                                background: 'none',
                                                border: 'none',
                                                p: 0,
                                                mt: 0.3,
                                                color: '#A1A1AA',
                                                fontSize: '12px',
                                                textDecoration: 'underline',
                                                cursor: 'pointer',
                                            }}
                                        >
                                            {showRules ? 'Скрыть правила' : 'Почитать правила'}
                                        </Typography>
                                    </Box>
                                </Box>

                                <Collapse in={showRules}>
                                    <Box
                                        sx={{
                                            maxHeight: 180,
                                            overflowY: 'auto',
                                            bgcolor: '#121212',
                                            borderRadius: '12px',
                                            border: '1px solid #232323',
                                            p: 1.75,
                                            fontSize: '12px',
                                            color: '#A1A1AA',
                                            lineHeight: 1.55,
                                        }}
                                    >
                                        <strong style={{ color: '#fff' }}>AtomGlide Global Account Policy</strong>
                                        <br />
                                        1. Для защиты от ботов и спама система временно проверяет технические параметры подключения.
                                        <br />
                                        2. Имя, логин и почта используются только для работы аккаунта и восстановления доступа и не передаются третьим лицам.
                                    </Box>
                                </Collapse>
                            </>
                        )}

                        {currentStep.id === 'verify' && (
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                                <Typography sx={{ fontSize: '14px', color: '#D4D4D8' }}>
                                    Письмо отправлено на <strong>{email.trim()}</strong>
                                </Typography>

                                <TextField
                                    fullWidth
                                    placeholder="000000"
                                    value={code}
                                    onChange={(e) => {
                                        const digits = e.target.value.replace(/\D/g, '').slice(0, 6);
                                        setCode(digits);
                                        if (error) setError('');
                                    }}
                                    autoComplete="one-time-code"
                                    slotProps={{
                                        htmlInput: {
                                            maxLength: 6,
                                            inputMode: 'numeric',
                                            pattern: '[0-9]*',
                                        },
                                    }}
                                    sx={{
                                        ...inputStyles,
                                        '& .MuiInputBase-input': {
                                            textAlign: 'center',
                                            letterSpacing: '10px',
                                            fontSize: '28px',
                                            fontWeight: 800,
                                            py: 1.5,
                                        },
                                    }}
                                />

                                <Box sx={{ bgcolor: '#141414', border: '1px solid #232323', borderRadius: '12px', p: 1.5 }}>
                                    <Typography sx={{ fontSize: '12.5px', color: '#A1A1AA', lineHeight: 1.45 }}>
                                        Не пришло письмо? Проверь папку <strong>«Спам»</strong> или подожди 30 секунд.
                                    </Typography>
                                    <Button
                                        type="button"
                                        disabled={loading}
                                        onClick={submitRegister}
                                        sx={{
                                            mt: 0.75,
                                            p: 0,
                                            minWidth: 0,
                                            color: '#fff',
                                            fontSize: '12.5px',
                                            fontWeight: 600,
                                            textTransform: 'none',
                                            textDecoration: 'underline',
                                        }}
                                    >
                                        Отправить код ещё раз
                                    </Button>
                                </Box>
                            </Box>
                        )}

                        {currentStep.id === 'done' && (
                            <Box sx={{ textAlign: 'center', py: 2 }}>
                                <Box
                                    sx={{
                                        width: 68,
                                        height: 68,
                                        borderRadius: '50%',
                                        bgcolor: '#fff',
                                        color: '#000',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        mx: 'auto',
                                        mb: 2,
                                        fontSize: '34px',
                                        fontWeight: 800,
                                    }}
                                >
                                    ✓
                                </Box>
                                <Typography sx={{ fontSize: '24px', fontWeight: 800, mb: 1 }}>
                                    Аккаунт создан!
                                </Typography>
                                <Typography sx={{ fontSize: '14px', color: '#A1A1AA', mb: 3 }}>
                                    Ты вошёл в систему как <strong>{username}</strong>. Можно слушать музыку!
                                </Typography>
                                <Button
                                    type="button"
                                    variant="contained"
                                    fullWidth
                                    onClick={() => {
                                        window.location.href = '/';
                                    }}
                                    sx={{
                                        bgcolor: '#fff',
                                        color: '#000',
                                        borderRadius: '14px',
                                        minHeight: '52px',
                                        fontSize: '16px',
                                        fontWeight: 700,
                                        textTransform: 'none',
                                        '&:hover': { bgcolor: '#e5e5e5' },
                                    }}
                                >
                                    Открыть Atom Music
                                </Button>
                            </Box>
                        )}

                        {info && !error && (
                            <Box
                                sx={{
                                    p: 1.5,
                                    borderRadius: '12px',
                                    bgcolor: 'rgba(76, 175, 80, 0.12)',
                                    border: '1px solid rgba(76, 175, 80, 0.35)',
                                }}
                            >
                                <Typography sx={{ color: '#81c784', fontSize: '13.5px', fontWeight: 500 }}>
                                    {info}
                                </Typography>
                            </Box>
                        )}

                        {error && (
                            <Box
                                sx={{
                                    p: 1.5,
                                    borderRadius: '12px',
                                    bgcolor: 'rgba(244, 67, 54, 0.12)',
                                    border: '1px solid rgba(244, 67, 54, 0.35)',
                                }}
                            >
                                <Typography sx={{ color: '#ff8a80', fontSize: '13.5px', fontWeight: 500 }}>
                                    {error}
                                </Typography>
                            </Box>
                        )}

                        {currentStep.id !== 'done' && (
                            <Box sx={{ display: 'flex', gap: 1.5, pt: { xs: 2.5, sm: 1.5 }, pb: { xs: 1, sm: 0 }, mt: { xs: 'auto', sm: 0 } }}>
                                {step > 0 && (
                                    <Button
                                        type="button"
                                        variant="outlined"
                                        onClick={handlePrev}
                                        disabled={loading}
                                        sx={{
                                            minWidth: { xs: '98px', sm: '124px' },
                                            minHeight: '54px',
                                            borderRadius: '14px',
                                            color: '#fff',
                                            borderColor: '#333',
                                            fontWeight: 600,
                                            fontSize: '15px',
                                            textTransform: 'none',
                                            '&:hover': { borderColor: '#fff', bgcolor: 'transparent' },
                                        }}
                                    >
                                        Назад
                                    </Button>
                                )}

                                <Button
                                    type="submit"
                                    variant="contained"
                                    disabled={loading}
                                    disableElevation
                                    sx={{
                                        flex: 1,
                                        minHeight: '54px',
                                        borderRadius: '14px',
                                        bgcolor: '#fff',
                                        color: '#000',
                                        fontWeight: 700,
                                        fontSize: '16px',
                                        textTransform: 'none',
                                        '&:hover': { bgcolor: '#e5e5e5' },
                                        '&:disabled': { bgcolor: 'rgba(255,255,255,0.4)', color: '#000' },
                                    }}
                                >
                                    {loading ? (
                                        <CircularProgress size={22} sx={{ color: '#000' }} />
                                    ) : currentStep.id === 'security' ? (
                                        'Получить код'
                                    ) : currentStep.id === 'verify' ? (
                                        'Подтвердить'
                                    ) : (
                                        'Продолжить'
                                    )}
                                </Button>
                            </Box>
                        )}
                    </Box>
                </Box>

                {/* Ссылка на вход для тех, у кого уже есть аккаунт */}
                {currentStep.id !== 'done' && (
                    <Box sx={{ textAlign: 'center', mt: { xs: 0, sm: 2 }, pt: { xs: 1.5, sm: 0 }, pb: { xs: 'calc(44px + env(safe-area-inset-bottom, 0px))', sm: 0 }, bgcolor: { xs: '#0C0C0C', sm: 'transparent' } }}>
                        <Button
                            type="button"
                            onClick={() => router.push('/login')}
                            sx={{
                                color: '#9ca3af',
                                textTransform: 'none',
                                fontSize: '14px',
                                fontFamily: SF_PRO_FONT,
                                '&:hover': { color: '#fff', bgcolor: 'transparent' },
                            }}
                        >
                            Уже есть аккаунт? <strong style={{ color: '#fff', marginLeft: 4 }}>Войти</strong>
                        </Button>
                    </Box>
                )}
            </Box>
        </Box>
    );
}
