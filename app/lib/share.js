"use client";

export async function shareContent({ title, text, url }) {
    if (typeof window === "undefined") return { ok: false, method: "none" };
    const shareUrl = url || window.location.href;

    // 1. Web Share API (мобильные браузеры / iOS / Android)
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
        try {
            await navigator.share({ title, text, url: shareUrl });
            return { ok: true, method: "native" };
        } catch (err) {
            if (err?.name === "AbortError") {
                return { ok: false, method: "cancelled" };
            }
        }
    }

    // 2. Буфер обмена
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        try {
            await navigator.clipboard.writeText(shareUrl);
            return { ok: true, method: "clipboard" };
        } catch {}
    }

    // 3. Fallback через временный textarea
    try {
        const el = document.createElement("textarea");
        el.value = shareUrl;
        el.setAttribute("readonly", "");
        el.style.position = "fixed";
        el.style.opacity = "0";
        document.body.appendChild(el);
        el.select();
        document.execCommand("copy");
        document.body.removeChild(el);
        return { ok: true, method: "clipboard" };
    } catch {
        return { ok: false, method: "error" };
    }
}

export function buildTrackShareUrl(track) {
    if (typeof window === "undefined" || !track?.id) return "";
    const u = new URL(window.location.origin);
    u.pathname = "/";
    u.searchParams.set("track", String(track.id));
    return u.toString();
}

export function buildPlaylistShareUrl(playlistId) {
    if (typeof window === "undefined" || !playlistId) return "";
    return `${window.location.origin}/playlist/${playlistId}`;
}
