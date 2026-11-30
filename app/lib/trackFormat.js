export const DEFAULT_COVER = "/5.png";

export function normalizeImageUrl(filePath) {
    if (!filePath) return DEFAULT_COVER;
    let url = filePath;
    url = url.replace("http://localhost:3001", "").replace("https://localhost:3001", "");
    url = url.replace("https://api.atomglide.of.by", "").replace("http://api.atomglide.of.by", "");
    url = url.replace("https://atomglide.com", "").replace("http://atomglide.com", "").replace("https://www.atomglide.com", "");
    if (url.startsWith("http://") || url.startsWith("https://")) return url;
    if (!url.startsWith("/")) url = "/" + url;
    if (!url.startsWith("/storage/")) url = "/storage" + url;
    return `https://atomglide.of.by${url}`;
}

function parseMetaList(raw) {
    if (!raw) return [];
    if (Array.isArray(raw)) return raw.map((x) => String(x).trim()).filter(Boolean);
    const str = String(raw).trim();
    if (!str) return [];
    try {
        const parsed = JSON.parse(str);
        if (Array.isArray(parsed)) return parsed.map((x) => String(x).trim()).filter(Boolean);
        return [String(parsed).trim()].filter(Boolean);
    } catch {
        return [str];
    }
}

export function formatTrackRow(t) {
    const trackId = t.ID || t.id || t.Id || 0;

    const genresList = parseMetaList(t.GENRES || t.genres || t.Genres);
    const authorsList = parseMetaList(t.AUTHORS || t.authors || t.Authors);

    const isGenericGenre =
        genresList.length === 0 ||
        (genresList.length === 1 && genresList[0].toLowerCase() === "general");

    // В старых записях БД genres содержит исполнителя, authors — жанр;
    // в новых загрузках genres может быть "General", тогда берём authors.
    let author = "Неизвестен";
    if (!isGenericGenre) {
        author = genresList.join(", ");
    } else if (authorsList.length > 0) {
        author = authorsList.join(", ");
    } else if (genresList.length > 0) {
        author = genresList.join(", ");
    }

    const cover = normalizeImageUrl(
        t.COVER_MAIN || t.coverMain || t.CoverMain || (trackId ? `https://atomglide.of.by/api/music/cover/${trackId}` : "")
    );

    const rawAlbum = t.ALBUM || t.album || t.Album || "";
    const albumTrimmed = String(rawAlbum).trim();
    const album = albumTrimmed && albumTrimmed.toLowerCase() !== "single" ? albumTrimmed : "";

    return {
        id: trackId,
        title: t.TITLE || t.title || t.Title || "Без названия",
        author,
        authors: authorsList,
        genres: genresList,
        album,
        duration: Number(t.DURATION || t.duration || t.Duration || 0),
        filePath: t.FILE_PATH || t.filePath || t.FilePath || "",
        cover,
        streamUrl: `https://atomglide.of.by/api/music/stream/${trackId}`,
    };
}
