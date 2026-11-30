const MY_UPLOADS_KEY = "atmusic:myUploads";
export const MY_UPLOADS_EVENT = "atmusic:uploads-changed";

export function getMyUploads() {
    if (typeof window === "undefined") return [];
    try {
        const raw = window.localStorage.getItem(MY_UPLOADS_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

export function addMyUpload(track) {
    if (typeof window === "undefined" || !track) return;
    try {
        const current = getMyUploads();
        const filtered = current.filter(
            (item) =>
                (track.id && item.id !== track.id) ||
                (!track.id && item.filePath !== track.filePath)
        );
        const next = [{ ...track, uploadedAt: Date.now() }, ...filtered].slice(0, 50);
        window.localStorage.setItem(MY_UPLOADS_KEY, JSON.stringify(next));
        window.dispatchEvent(new Event(MY_UPLOADS_EVENT));
    } catch {}
}

export function resolveMyUploadTracks(allTracks, savedUploads) {
    if (!Array.isArray(savedUploads) || savedUploads.length === 0) return [];
    const serverList = Array.isArray(allTracks) ? allTracks : [];

    return savedUploads
        .map((saved) => {
            const matched = serverList.find(
                (t) =>
                    (saved.id && Number(t.id) === Number(saved.id)) ||
                    (saved.title && t.title?.toLowerCase().trim() === saved.title.toLowerCase().trim())
            );
            if (matched) return matched;
            return saved;
        })
        .filter(Boolean);
}
