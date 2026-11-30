import { NextRequest, NextResponse } from "next/server";
import {
    formatYandexCover,
    getYandexTimeoutMs,
    getYandexToken,
    yandexHeaders,
} from "../_helpers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface YandexArtist {
    name?: string;
}

interface YandexAlbum {
    title?: string;
    coverUri?: string;
}

interface YandexRawTrack {
    id?: string | number;
    realId?: string | number;
    title?: string;
    available?: boolean;
    durationMs?: number;
    coverUri?: string;
    artists?: YandexArtist[];
    albums?: YandexAlbum[];
}

export async function GET(request: NextRequest) {
    const q = (request.nextUrl.searchParams.get("q") || "").trim();
    if (!q) {
        return NextResponse.json({ yandexConfigured: Boolean(getYandexToken()), tracks: [] });
    }

    const token = getYandexToken();
    if (!token) {
        return NextResponse.json({
            yandexConfigured: false,
            tracks: [],
        });
    }

    try {
        const url = `https://api.music.yandex.net/search?text=${encodeURIComponent(q)}&type=track&page=0&nocorrect=false`;
        const res = await fetch(url, {
            headers: yandexHeaders(token),
            signal: AbortSignal.timeout(getYandexTimeoutMs()),
        });

        if (!res.ok) {
            return NextResponse.json(
                {
                    yandexConfigured: true,
                    tracks: [],
                    error: `Yandex API status ${res.status}`,
                },
                { status: 502 }
            );
        }

        const data = await res.json();
        const rawResults: YandexRawTrack[] = data?.result?.tracks?.results || [];

        const tracks = rawResults
            .filter((t) => t && t.available !== false && (t.id || t.realId))
            .slice(0, 15)
            .map((t) => {
                const rawId = String(t.id ?? t.realId);
                const artists = (t.artists || [])
                    .map((a) => a.name?.trim())
                    .filter(Boolean)
                    .join(", ");
                const firstAlbum = t.albums?.[0];
                const rawAlbum = (firstAlbum?.title || "").trim();
                const album = rawAlbum.toLowerCase() === "single" ? "" : rawAlbum;
                const cover = formatYandexCover(t.coverUri || firstAlbum?.coverUri);

                return {
                    id: `ym:${rawId}`,
                    yandexId: rawId,
                    title: t.title || "Без названия",
                    author: artists || "Неизвестен",
                    album,
                    duration: Math.round((t.durationMs || 0) / 1000),
                    cover,
                    streamUrl: `/api/yandex/stream?id=${encodeURIComponent(rawId)}`,
                    source: "yandex",
                };
            });

        return NextResponse.json({
            yandexConfigured: true,
            tracks,
        });
    } catch (error) {
        console.error("Yandex search error:", error);
        return NextResponse.json(
            {
                yandexConfigured: true,
                tracks: [],
                error: "Не удалось выполнить поиск в Яндекс Музыке",
            },
            { status: 502 }
        );
    }
}
