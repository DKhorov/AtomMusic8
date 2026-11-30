"use client";
import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

function timeGreeting(h) {
    if (h < 5) return 'Доброй ночи';
    if (h < 12) return 'Доброе утро';
    if (h < 18) return 'Добрый день';
    return 'Добрый вечер';
}

const PHRASES = [
    'Какие планы на вечер?',
    'Что послушаем сегодня?',
    'Пора в наушники',
    'Твоя очередь выбирать трек',
    'Музыка под твоё настроение',
    'Поставь что-нибудь новенькое',
    'Волна уже готова',
    'Подпевай, если знаешь слова',
    'Врубай громче',
    'Пусть играют сердце',
];

export default function Greeting() {

    const [greeting, setGreeting] = useState('Добрый вечер');
    const [phrase, setPhrase] = useState('Какие планы на вечер?');

    useEffect(() => {
        const now = new Date();
        setGreeting(timeGreeting(now.getHours()));
        setPhrase(PHRASES[Math.floor(Math.random() * PHRASES.length)]);
    }, []);

    return (
        <Box sx={{ px: { xs: 2, sm: 4 }, mb: { xs: 2, sm: 4 } }}>
            <Typography sx={{ color: '#a0a0a0', fontSize: { xs: '11px', sm: '12px' }, letterSpacing: '1px', mb: { xs: 0.5, sm: 1 } }}>
                ATOMGLIDE MUSIC
            </Typography>
            <Typography sx={{ color: 'white', fontSize: { xs: '22px', sm: '32px' }, fontWeight: 600, lineHeight: 1.2 }}>
                {greeting}! {phrase}
            </Typography>
        </Box>
    );
}
