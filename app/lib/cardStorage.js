export const LAST_DRAFT_KEY = 'atmusic:card:lastDraft';
export const CUSTOM_SONGS_KEY = 'atmusic:card:customSongs';
export const TUTORIAL_SEEN_KEY = 'atmusic:card:tutorialSeen';
export const CARD_DRAFT_EVENT = 'atmusic:card-draft-change';

const MAX_INLINE_IMAGE_CHARS = 550_000;

export function loadLastDraft() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(LAST_DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    if (!parsed.title && !parsed.artist && !parsed.lyrics) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveLastDraft(state, scrollTop = 0) {
  if (typeof window === 'undefined') return false;
  try {
    const safeCustomImage =
      typeof state.customImageDataUrl === 'string' &&
      state.customImageDataUrl.length <= MAX_INLINE_IMAGE_CHARS
        ? state.customImageDataUrl
        : null;

    const payload = {
      sourceMode: state.sourceMode || 'atomglide',
      selectedTrackId: state.selectedTrackId ?? null,
      title: state.title || '',
      artist: state.artist || '',
      lyrics: state.lyrics || '',
      selectedLines: Array.isArray(state.selectedLines) ? state.selectedLines : [],
      frameLines: state.frameLines || 4,
      scrollTop: Number.isFinite(scrollTop) ? Math.max(0, Math.round(scrollTop)) : 0,
      cleanPunctuation: Boolean(state.cleanPunctuation),
      viewfinderLight: Boolean(state.viewfinderLight),
      format: state.format === 'story' ? 'square' : (state.format || 'square'),
      botColorMode: state.botColorMode || 'auto',
      backgroundId: state.backgroundId || 'vologda-twilight',
      trackCoverUrl: state.trackCoverUrl || null,
      customImageDataUrl: safeCustomImage,
      imageZoom: state.imageZoom ?? 1,
      imageOffsetX: state.imageOffsetX ?? 0,
      imageOffsetY: state.imageOffsetY ?? 0,
      imageBrightness: state.imageBrightness ?? 100,
      imageContrast: state.imageContrast ?? 104,
      imageBlur: state.imageBlur ?? 0,
      imageDim: state.imageDim ?? 10,
      imageVignette: state.imageVignette ?? 18,
      filmGrain: state.filmGrain ?? 6,
      theme: state.theme || 'classic',
      font: state.font || 'benzin',
      fontSize: state.fontSize ?? 36,
      lineGap: state.lineGap ?? 14,
      stripRadius: state.stripRadius ?? 0,
      textAlign: state.textAlign || 'left',
      textPosition: state.textPosition || 'bottom',
      exportFormat: state.exportFormat || 'png',
      exportScale: state.exportScale || 1,
      updatedAt: Date.now(),
    };

    window.localStorage.setItem(LAST_DRAFT_KEY, JSON.stringify(payload));
    window.dispatchEvent(new Event(CARD_DRAFT_EVENT));
    return true;
  } catch {
    // Fallback without custom image if quota exceeded
    try {
      const { customImageDataUrl, ...withoutImg } = state;
      void customImageDataUrl;
      window.localStorage.setItem(
        LAST_DRAFT_KEY,
        JSON.stringify({
          ...withoutImg,
          customImageDataUrl: null,
          scrollTop: Number.isFinite(scrollTop) ? Math.max(0, Math.round(scrollTop)) : 0,
          updatedAt: Date.now(),
        })
      );
      window.dispatchEvent(new Event(CARD_DRAFT_EVENT));
      return true;
    } catch {
      return false;
    }
  }
}

export function loadCustomSongs() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CUSTOM_SONGS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((s) => s && typeof s === 'object' && (s.title || s.lyrics))
      : [];
  } catch {
    return [];
  }
}

export function saveCustomSong({ id, title, artist, lyrics }) {
  if (typeof window === 'undefined') return [];
  const cleanTitle = String(title || '').trim() || 'Без названия';
  const cleanArtist = String(artist || '').trim() || 'Свой трек';
  const cleanLyrics = String(lyrics || '').trim();
  const list = loadCustomSongs();

  const existingIdx = id
    ? list.findIndex((s) => s.id === id)
    : list.findIndex(
        (s) =>
          s.title.toLowerCase() === cleanTitle.toLowerCase() &&
          s.artist.toLowerCase() === cleanArtist.toLowerCase()
      );

  const entry = {
    id: existingIdx >= 0 ? list[existingIdx].id : `custom-${Date.now()}`,
    title: cleanTitle,
    artist: cleanArtist,
    lyrics: cleanLyrics,
    updatedAt: Date.now(),
  };

  let next;
  if (existingIdx >= 0) {
    next = [entry, ...list.filter((_, idx) => idx !== existingIdx)];
  } else {
    next = [entry, ...list].slice(0, 60);
  }

  try {
    window.localStorage.setItem(CUSTOM_SONGS_KEY, JSON.stringify(next));
  } catch {
    // ignore quota error
  }
  return next;
}

export function deleteCustomSong(id) {
  if (typeof window === 'undefined') return [];
  const next = loadCustomSongs().filter((s) => s.id !== id);
  try {
    window.localStorage.setItem(CUSTOM_SONGS_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

export function clearLastDraft() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(LAST_DRAFT_KEY);
    window.dispatchEvent(new Event(CARD_DRAFT_EVENT));
  } catch {
    // ignore
  }
}

export function clearCustomSongs() {
  if (typeof window === 'undefined') return [];
  try {
    window.localStorage.removeItem(CUSTOM_SONGS_KEY);
  } catch {
    // ignore
  }
  return [];
}

export function hasSeenTutorial() {
  if (typeof window === 'undefined') return true;
  try {
    return window.localStorage.getItem(TUTORIAL_SEEN_KEY) === '1';
  } catch {
    return true;
  }
}

export function markTutorialSeen() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(TUTORIAL_SEEN_KEY, '1');
  } catch {
    // ignore
  }
}
