"use client";

export const EQ_PRESETS = [
    { id: "flat", label: "Обычный", low: 0, mid: 0, high: 0 },
    { id: "bass", label: "Басы", low: 6, mid: -1, high: 1.5 },
    { id: "vocal", label: "Вокал", low: -2, mid: 4.5, high: 2 },
    { id: "night", label: "Ночной", low: -3, mid: 2, high: -3.5 },
    { id: "electronic", label: "Электро", low: 5, mid: -2, high: 4.5 },
];

let audioCtx = null;
let connectedAudio = null;
let filters = null;

function ensureGraph(audio) {
    if (typeof window === "undefined" || !audio) return null;
    if (connectedAudio === audio && filters) {
        if (audioCtx && audioCtx.state === "suspended") {
            audioCtx.resume().catch(() => {});
        }
        return filters;
    }

    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;

    try {
        if (!audio.crossOrigin) {
            const wasPlaying = !audio.paused;
            const t = audio.currentTime || 0;
            const src = audio.src;
            audio.crossOrigin = "anonymous";
            if (src) {
                audio.src = src;
                if (t > 0) {
                    const restore = () => {
                        try { audio.currentTime = t; } catch {}
                        audio.removeEventListener("loadedmetadata", restore);
                    };
                    audio.addEventListener("loadedmetadata", restore);
                }
                if (wasPlaying) {
                    audio.play().catch(() => {});
                }
            }
        }

        audioCtx = audioCtx || new Ctx();
        const source = audioCtx.createMediaElementSource(audio);

        const low = audioCtx.createBiquadFilter();
        low.type = "lowshelf";
        low.frequency.value = 85;

        const mid = audioCtx.createBiquadFilter();
        mid.type = "peaking";
        mid.frequency.value = 1200;
        mid.Q.value = 1;

        const high = audioCtx.createBiquadFilter();
        high.type = "highshelf";
        high.frequency.value = 8000;

        source.connect(low);
        low.connect(mid);
        mid.connect(high);
        high.connect(audioCtx.destination);

        connectedAudio = audio;
        filters = { low, mid, high };

        if (audioCtx.state === "suspended") {
            audioCtx.resume().catch(() => {});
        }
        return filters;
    } catch {
        return null;
    }
}

export function applyEqualizerPreset(audio, presetId) {
    const preset = EQ_PRESETS.find((p) => p.id === presetId) || EQ_PRESETS[0];

    // Если эквалайзер выключен (flat) и граф ещё не создавался — не трогаем <audio>
    if (preset.id === "flat" && !filters) {
        return;
    }

    const f = ensureGraph(audio);
    if (!f || !audioCtx) return;

    const now = audioCtx.currentTime;
    try {
        f.low.gain.setTargetAtTime(preset.low, now, 0.04);
        f.mid.gain.setTargetAtTime(preset.mid, now, 0.04);
        f.high.gain.setTargetAtTime(preset.high, now, 0.04);
    } catch {
        f.low.gain.value = preset.low;
        f.mid.gain.value = preset.mid;
        f.high.gain.value = preset.high;
    }
}
