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

let cachedGreeting = null;
let cachedPhrase = null;

export default function Greeting() {
    const [greeting, setGreeting] = useState(() => cachedGreeting || 'Добрый вечер');
    const [phrase, setPhrase] = useState(() => cachedPhrase || 'Какие планы на вечер?');

    useEffect(() => {
        if (!cachedGreeting) {
            cachedGreeting = timeGreeting(new Date().getHours());
        }
        if (!cachedPhrase) {
            cachedPhrase = PHRASES[Math.floor(Math.random() * PHRASES.length)];
        }
        setGreeting(cachedGreeting);
        setPhrase(cachedPhrase);
    }, []);

    return (
        <Box sx={{ px: { xs: 3.5, sm: 4 }, mt: { xs: 1, sm: 0 }, mb: { xs: 2.5, sm: 4 } }}>
            <Box
                component="img"
                src="/7.png"
                alt=""
                sx={{
                    display: 'block',
                    width: 30,
                    height: 30,
                    objectFit: 'contain',
                    mb: 1.5,
                }}
            />
            <Typography sx={{ color: 'white', fontSize: { xs: '22px', sm: '32px' }, fontWeight: 600, lineHeight: 1.2 }}>
                {greeting}! {phrase}
            </Typography>
        </Box>
    );
}
