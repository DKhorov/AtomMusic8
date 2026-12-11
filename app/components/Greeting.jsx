"use client";
import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

function getTimeSlot(h) {
    if (h < 5) return 'night';
    if (h < 12) return 'morning';
    if (h < 18) return 'day';
    return 'evening';
}

const GREETINGS = {
    night: 'Доброй ночи',
    morning: 'Доброе утро',
    day: 'Добрый день',
    evening: 'Добрый вечер',
};

const PHRASES_BY_SLOT = {
    night: [
        'Пора в наушники',
        'Что послушаем этой ночью?',
        'Музыка для позднего часа',
        'Включай наушники и отдыхай',
        'Тихая волна уже готова',
    ],
    morning: [
        'С какого трека начнём день?',
        'Заряжаем утро музыкой',
        'Что послушаем сегодня?',
        'Поставь что-нибудь новенькое',
        'Музыка под твоё настроение',
    ],
    day: [
        'Врубай громче',
        'Что послушаем сегодня?',
        'Твоя очередь выбирать трек',
        'Волна уже готова',
        'Подпевай, если знаешь слова',
    ],
    evening: [
        'Какие планы на вечер?',
        'Пора в наушники',
        'Поставь что-нибудь новенькое',
        'Музыка под твоё настроение',
        'Твоя очередь выбирать трек',
    ],
};

let cachedGreeting = null;
let cachedPhrase = null;

export default function Greeting() {
    const [greeting, setGreeting] = useState(() => cachedGreeting || 'Добрый вечер');
    const [phrase, setPhrase] = useState(() => cachedPhrase || 'Какие планы на вечер?');

    useEffect(() => {
        const slot = getTimeSlot(new Date().getHours());
        if (!cachedGreeting) {
            cachedGreeting = GREETINGS[slot];
        }
        if (!cachedPhrase) {
            const list = PHRASES_BY_SLOT[slot];
            cachedPhrase = list[Math.floor(Math.random() * list.length)];
        }
        queueMicrotask(() => {
            setGreeting(cachedGreeting);
            setPhrase(cachedPhrase);
        });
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
