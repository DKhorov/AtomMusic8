const norm = (v) =>
    String(v ?? "")
        .toLowerCase()
        .replace(/ё/g, "е")
        .replace(/\s+/g, " ")
        .trim();

/**
 * Реестр скрытых треков (модерация).
 * Новые треки, которых нет в этом списке, отображаются как обычно.
 */
export const HIDDEN_TRACK_IDS = new Set([
    // Можно добавлять числовые/строковые ID треков при необходимости
]);

export const HIDDEN_TRACK_RULES = [
    { title: "молодой скинхед", author: "банда москвы" },
    { title: "антифа!", author: "банда москвы" },
    { title: "русский корпус", author: "вместе с нами" },
    { title: "pagan trap", author: "svarog" },
    { title: "я русский", author: "лабарум" },
    { titlePrefix: "дед мой был" },
    { title: "арийский легион", author: "банда москвы" },
];

export function isTrackHidden(track) {
    if (!track) return false;
    if (track.id != null && HIDDEN_TRACK_IDS.has(String(track.id))) {
        return true;
    }

    const title = norm(track.title);
    const author = norm(track.author);

    return HIDDEN_TRACK_RULES.some((rule) => {
        const titleMatches = rule.title
            ? title === rule.title
            : rule.titlePrefix
              ? title.startsWith(rule.titlePrefix)
              : true;

        if (!titleMatches) return false;

        if (rule.author) {
            return author.includes(rule.author);
        }
        return true;
    });
}

export function filterVisibleTracks(list) {
    if (!Array.isArray(list)) return [];
    return list.filter((track) => !isTrackHidden(track));
}
