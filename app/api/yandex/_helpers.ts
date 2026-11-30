import crypto from "node:crypto";

const YANDEX_API_BASE = "https://api.music.yandex.net";
const SIGN_SALT = "XGRlBW9FXlekgbPrRHuSiA";

interface DirectUrlCacheEntry {
    url: string;
    expiresAt: number;
}

const directUrlCache = new Map<string, DirectUrlCacheEntry>();
const CACHE_TTL_MS = 4 * 60 * 1000;

export function getYandexToken(): string {
    return (process.env.YANDEX_MUSIC_TOKEN || "").trim();
}

export function getYandexTimeoutMs(): number {
    const raw = Number(process.env.YANDEX_MUSIC_TIMEOUT || "");
    if (Number.isFinite(raw) && raw > 0) return raw * 1000;
    return 15000;
}

export function yandexHeaders(token: string): Record<string, string> {
    return {
        Authorization: `OAuth ${token}`,
        "X-Yandex-Music-Client": "YandexMusicAndroid/24023621",
        "User-Agent": "Yandex-Music-API",
        Accept: "application/json",
    };
}

export function formatYandexCover(coverUri?: string | null, size = "400x400"): string {
    if (!coverUri) return "";
    const clean = coverUri.replace("%%", size);
    if (clean.startsWith("http://") || clean.startsWith("https://")) return clean;
    return `https://${clean}`;
}

interface DownloadInfoItem {
    codec?: string;
    bitrateInKbps?: number;
    downloadInfoUrl?: string;
    direct?: boolean;
}

function extractXmlTag(xml: string, tag: string): string {
    const match = xml.match(new RegExp(`<${tag}>([^<]*)</${tag}>`, "i"));
    return match ? match[1].trim() : "";
}

export async function resolveYandexDirectUrl(trackId: string): Promise<string | null> {
    const cached = directUrlCache.get(trackId);
    if (cached && cached.expiresAt > Date.now()) {
        return cached.url;
    }

    const token = getYandexToken();
    if (!token) return null;

    const timeout = getYandexTimeoutMs();
    const infoRes = await fetch(
        `${YANDEX_API_BASE}/tracks/${encodeURIComponent(trackId)}/download-info`,
        {
            headers: yandexHeaders(token),
            signal: AbortSignal.timeout(timeout),
        }
    );
    if (!infoRes.ok) return null;

    const infoJson = await infoRes.json();
    const items: DownloadInfoItem[] = Array.isArray(infoJson?.result) ? infoJson.result : [];
    if (items.length === 0) return null;

    const mp3Items = items.filter((item) => item.codec === "mp3" && item.downloadInfoUrl);
    const chosen =
        mp3Items.length > 0
            ? mp3Items.reduce((best, cur) =>
                  Math.abs((cur.bitrateInKbps || 192) - 192) <
                  Math.abs((best.bitrateInKbps || 192) - 192)
                      ? cur
                      : best
              )
            : items.find((item) => Boolean(item.downloadInfoUrl));

    if (!chosen?.downloadInfoUrl) return null;

    const xmlRes = await fetch(chosen.downloadInfoUrl, {
        headers: yandexHeaders(token),
        signal: AbortSignal.timeout(timeout),
    });
    if (!xmlRes.ok) return null;

    const xmlText = await xmlRes.text();
    const host = extractXmlTag(xmlText, "host");
    const path = extractXmlTag(xmlText, "path");
    const ts = extractXmlTag(xmlText, "ts");
    const s = extractXmlTag(xmlText, "s");

    if (!host || !path || !ts || !s) return null;

    const cleanPath = path.startsWith("/") ? path : `/${path}`;
    const sign = crypto
        .createHash("md5")
        .update(`${SIGN_SALT}${cleanPath.slice(1)}${s}`)
        .digest("hex");

    const directUrl = `https://${host}/get-mp3/${sign}/${ts}${cleanPath}`;
    directUrlCache.set(trackId, {
        url: directUrl,
        expiresAt: Date.now() + CACHE_TTL_MS,
    });
    return directUrl;
}
