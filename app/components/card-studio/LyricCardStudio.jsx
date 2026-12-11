"use client";
import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { useRouter, useSearchParams } from 'next/navigation';
import { useMusic } from '../../context/MusicContext';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/axios';
import { formatTrackRow, DEFAULT_COVER } from '../../lib/trackFormat';
import { filterVisibleTracks } from '../../lib/hiddenTracks';
import { getLyricsForTitle } from '../../lib/lyricsRegistry';
import {
  ASPECT_FORMATS,
  DEFAULT_VOLOGDA_LYRICS,
  lyricsArrayToPlainText,
  renderAtomGlideCard,
  resolveBenzinFamily,
} from '../../lib/lyricCardEngine';
import {
  clearCustomSongs,
  clearLastDraft,
  deleteCustomSong,
  hasSeenTutorial,
  loadCustomSongs,
  loadLastDraft,
  markTutorialSeen,
  saveCustomSong,
  saveLastDraft,
} from '../../lib/cardStorage';
import StudioTopBar from './StudioTopBar';
import LyricSelectTab from './LyricSelectTab';
import SourcePickerTab from './SourcePickerTab';
import StyleSettingsTab from './StyleSettingsTab';
import PreviewStage from './PreviewStage';
import styles from './LyricCardStudio.module.css';

const CardTutorialModal = dynamic(() => import('./CardTutorialModal'), { ssr: false });

const CURATED_FALLBACK_TRACKS = [
  { id: 'local-vologda', title: 'Вологда', author: 'ВИА Песняры', cover: '/card-bg/thumbs/vologda-twilight.jpg', lyricsText: DEFAULT_VOLOGDA_LYRICS, startLine: 5 },
  { id: 'local-bohemian', title: 'Bohemian Rhapsody', author: 'Queen', cover: '/card-bg/thumbs/midnight-rain.jpg', registryKey: 'bohemian rhapsody' },
  { id: 'local-nautilus', title: 'Я хочу быть с тобой', author: 'Наутилус Помпилиус', cover: '/card-bg/thumbs/alpine-mist.jpg', registryKey: 'я хочу быть с тобой' },
  { id: 'local-lirika', title: 'Лирика', author: 'Сектор Газа', cover: '/card-bg/thumbs/golden-horizon.jpg', registryKey: 'лирика' },
  { id: 'local-save-tears', title: 'Save Your Tears', author: 'The Weeknd', cover: '/card-bg/thumbs/neon-alley.jpg', registryKey: 'save your tears' },
  { id: 'local-billie-jean', title: 'Billie Jean', author: 'Michael Jackson', cover: '/card-bg/thumbs/vinyl-warm.jpg', registryKey: 'billie jean' },
  { id: 'local-free', title: 'Я свободен', author: 'Кипелов', cover: '/card-bg/thumbs/snow-morning.jpg', registryKey: 'я свободен' },
  { id: 'local-kroshka', title: 'Крошка моя', author: 'Руки Вверх!', cover: '/card-bg/thumbs/bright-clouds.jpg', registryKey: 'крошка моя' },
  { id: 'local-stytsamen', title: 'Стыцамэн', author: 'Иван Дорн', cover: '/card-bg/thumbs/neon-alley.jpg', registryKey: 'стыцамэн' },
  { id: 'local-spring', title: 'Запахло весной', author: 'Бутырка', cover: '/card-bg/thumbs/vologda-twilight.jpg', registryKey: 'запахло весной' },
  { id: 'local-zemfira', title: 'П.М.М.Л.', author: 'Земфира', cover: '/card-bg/thumbs/midnight-rain.jpg', registryKey: 'п.м.м.л' },
  { id: 'local-still', title: "I'm Still Standing", author: 'Elton John', cover: '/card-bg/thumbs/vinyl-warm.jpg', registryKey: 'still standing' },
];

const PLACEHOLDER_LYRICS = `Зайди в бота @atomusic_bot
Набери /lyrics в чате бота
Напиши название трека и найти в поиске
Нажми "Выслать в чат" и скопируй текст 
и вставь в раздел Строки, чтобы сделать карточку`;

const INITIAL_CARD_STATE = {
  sourceMode: 'atomglide',
  selectedTrackId: null,
  title: 'Привет!',
  artist: 'В разделе "Строки" - напиши название трека и автора',
  lyrics: PLACEHOLDER_LYRICS,
  selectedLines: PLACEHOLDER_LYRICS.split('\n').slice(0, 4),
  frameLines: 4,
  cleanPunctuation: true,
  viewfinderLight: true,

  format: 'square',
  botColorMode: 'auto',

  backgroundId: 'grad-obsidian',
  trackCoverUrl: null,
  customImageDataUrl: null,
  imageZoom: 1,
  imageOffsetX: 0,
  imageOffsetY: 0,
  imageBrightness: 100,
  imageContrast: 104,
  imageBlur: 0,
  imageDim: 10,
  imageVignette: 18,
  filmGrain: 6,

  theme: 'classic',
  font: 'benzin',
  fontSize: 36,
  lineGap: 14,
  stripRadius: 0,
  textAlign: 'left',
  textPosition: 'bottom',

  exportFormat: 'png',
  exportScale: 1,
};

const PHOTO_INPUT_ID = 'atomglide-card-photo-input';

async function normalizeUploadedPhotoToDataUrl(file) {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new window.Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = objectUrl;
    });

    const maxSide = 2048;
    const w = img.naturalWidth || img.width;
    const h = img.naturalHeight || img.height;
    const scale = Math.min(1, maxSide / Math.max(1, w, h));
    const outW = Math.max(1, Math.round(w * scale));
    const outH = Math.max(1, Math.round(h * scale));

    const canvas = document.createElement('canvas');
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, outW, outH);
    return canvas.toDataURL('image/jpeg', 0.92);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function resolveTrackLyricsText(track) {
  if (!track) return '';
  if (track.lyricsText) return track.lyricsText;
  if (Array.isArray(track.lyrics) && track.lyrics.length > 0) {
    return lyricsArrayToPlainText(track.lyrics);
  }
  const key = track.registryKey || track.title || '';
  const fromReg = getLyricsForTitle(key);
  if (fromReg) return lyricsArrayToPlainText(fromReg);
  return '';
}

export default function LyricCardStudio() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { tracks, setTracks, currentTrack } = useMusic();
  const { isAuthed } = useAuth();

  const [state, setState] = useState(INITIAL_CARD_STATE);
  const [activeTab, setActiveTab] = useState('select');
  const [trackSearch, setTrackSearch] = useState('');
  const [onlyWithLyrics, setOnlyWithLyrics] = useState(true);
  const [loadingTracks, setLoadingTracks] = useState(false);
  const [resolvedBotColor, setResolvedBotColor] = useState('light');
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [isPanning, setIsPanning] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [scrollGoal, setScrollGoal] = useState({ line: 0, top: null, key: 1 });
  const [missingLyricsNotice, setMissingLyricsNotice] = useState(false);
  const [customSongs, setCustomSongs] = useState([]);
  const [tutorialOpen, setTutorialOpen] = useState(false);
  const [highlightCustomInputs, setHighlightCustomInputs] = useState(false);
  const [isCardLoading, setIsCardLoading] = useState(true);

  const shellRef = useRef(null);
  const canvasRef = useRef(null);
  const rollerRef = useRef(null);
  const fileInputRef = useRef(null);
  const toastTimerRef = useRef(null);
  const panStateRef = useRef(null);
  const queryAppliedRef = useRef(false);
  const draftHydratedRef = useRef(false);
  const loadedFromDraftRef = useRef(false);
  const userTouchedRef = useRef(false);
  const rollerScrollTopRef = useRef(0);
  const saveTimerRef = useRef(null);
  const pageScrollLockedRef = useRef(false);
  const lockedShellTopRef = useRef(0);

  const handleRollerScrollLockChange = useCallback((locked) => {
    pageScrollLockedRef.current = Boolean(locked);
    if (locked && shellRef.current) {
      lockedShellTopRef.current = shellRef.current.scrollTop;
    }
  }, []);

  // Hard-freeze .studioShell scrollTop while finger is actively scrolling/resizing inside the white lyrics box
  useEffect(() => {
    const shell = shellRef.current;
    if (!shell) return undefined;
    const onShellScroll = () => {
      if (pageScrollLockedRef.current) {
        shell.scrollTop = lockedShellTopRef.current;
      }
    };
    shell.addEventListener('scroll', onShellScroll, { passive: true });
    return () => shell.removeEventListener('scroll', onShellScroll);
  }, []);

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(''), 2500);
  }, []);

  const updateState = useCallback((patch) => {
    userTouchedRef.current = true;
    setState((prev) => (typeof patch === 'function' ? patch(prev) : { ...prev, ...patch }));
  }, []);

  // Hydrate saved custom songs, last draft, and first-time tutorial
  useEffect(() => {
    const isNew = searchParams.get('new') === '1';
    const hasTrackParam = Boolean(searchParams.get('track'));

    queueMicrotask(() => {
      setCustomSongs(loadCustomSongs());

      if (!isNew && !hasTrackParam) {
        const draft = loadLastDraft();
        if (draft) {
          loadedFromDraftRef.current = true;
          setState((prev) => ({
            ...prev,
            ...draft,
            format: draft.format === 'story' ? 'square' : (draft.format || 'square'),
          }));
          if (typeof draft.scrollTop === 'number' && draft.scrollTop > 0) {
            rollerScrollTopRef.current = draft.scrollTop;
            setScrollGoal((g) => ({ line: null, top: draft.scrollTop, key: g.key + 1 }));
          }
        }
      }

      if (!hasSeenTutorial()) {
        setTutorialOpen(true);
        markTutorialSeen();
      }

      draftHydratedRef.current = true;
    });
  }, [searchParams]);

  // Auto-save draft to localStorage
  const persistDraftDebounced = useCallback((nextState, scrollPx) => {
    if (!draftHydratedRef.current) return;
    clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      saveLastDraft(nextState, scrollPx);
    }, 300);
  }, []);

  useEffect(() => {
    persistDraftDebounced(state, rollerScrollTopRef.current);
    return () => clearTimeout(saveTimerRef.current);
  }, [state, persistDraftDebounced]);

  // Refresh roller geometry without losing scroll position when returning to select tab
  useEffect(() => {
    if (activeTab !== 'select') return;
    const id = requestAnimationFrame(() => {
      rollerRef.current?.refreshGeometry();
    });
    return () => cancelAnimationFrame(id);
  }, [activeTab]);

  // Load AtomGlide tracks if not yet fetched
  useEffect(() => {
    if (tracks.length > 0) return;
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) setLoadingTracks(true);
    });
    api
      .get('/music/list')
      .then((res) => {
        if (cancelled) return;
        const formatted = filterVisibleTracks((res.data?.tracks || []).map(formatTrackRow));
        if (formatted.length > 0) setTracks(formatted);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoadingTracks(false);
      });
    return () => {
      cancelled = true;
    };
  }, [tracks.length, setTracks, isAuthed]);

  const catalogTracks = useMemo(() => {
    const list = [];
    const seen = new Set();

    if (tracks.length > 0) {
      tracks.forEach((t) => {
        const lyricsText = resolveTrackLyricsText(t);
        const key = `${(t.title || '').toLowerCase()}::${(t.author || '').toLowerCase()}`;
        seen.add(key);
        list.push({
          id: String(t.id),
          title: t.title || 'Без названия',
          author: t.author || 'Неизвестен',
          cover: t.cover && t.cover !== DEFAULT_COVER ? t.cover : null,
          lyricsText,
          hasLyrics: lyricsText.length > 0,
          isServerTrack: true,
        });
      });
    }

    CURATED_FALLBACK_TRACKS.forEach((ft) => {
      const key = `${ft.title.toLowerCase()}::${ft.author.toLowerCase()}`;
      if (seen.has(key)) return;
      const lyricsText = resolveTrackLyricsText(ft);
      list.push({
        id: ft.id,
        title: ft.title,
        author: ft.author,
        cover: ft.cover,
        lyricsText,
        hasLyrics: lyricsText.length > 0,
        startLine: ft.startLine ?? 0,
        isServerTrack: false,
      });
    });

    return list.sort((a, b) => Number(b.hasLyrics) - Number(a.hasLyrics));
  }, [tracks]);

  const filteredCatalog = useMemo(() => {
    const q = trackSearch.trim().toLowerCase();
    return catalogTracks.filter((t) => {
      if (onlyWithLyrics && !t.hasLyrics) return false;
      if (!q) return true;
      return t.title.toLowerCase().includes(q) || t.author.toLowerCase().includes(q);
    });
  }, [catalogTracks, trackSearch, onlyWithLyrics]);

  const selectAtomGlideTrack = useCallback(
    (trackItem, { switchToRoller = true } = {}) => {
      const lyricsText = trackItem.lyricsText || resolveTrackLyricsText(trackItem);
      const hasValidCover = Boolean(trackItem.cover) && trackItem.cover !== DEFAULT_COVER;
      const startLine = trackItem.startLine ?? 0;

      updateState((prev) => {
        const previewInitialLines = lyricsText
          ? lyricsText
              .split(/\r?\n/)
              .slice(startLine, startLine + (prev.frameLines || 4))
              .filter((l) => l.trim().length > 0)
          : [];
        return {
          ...prev,
          sourceMode: 'atomglide',
          selectedTrackId: String(trackItem.id),
          title: trackItem.title || 'Без названия',
          artist: trackItem.author || 'Неизвестен',
          lyrics: lyricsText,
          selectedLines: previewInitialLines,
          trackCoverUrl: hasValidCover ? String(trackItem.cover).replace('/card-bg/thumbs/', '/card-bg/') : null,
          backgroundId: hasValidCover
            ? (trackItem.id === 'local-vologda' ? 'vologda-twilight' : 'track-cover')
            : prev.backgroundId,
          customImageDataUrl: null,
          imageZoom: 1,
          imageOffsetX: 0,
          imageOffsetY: 0,
        };
      });

      if (lyricsText) {
        setMissingLyricsNotice(false);
        rollerScrollTopRef.current = 0;
        setScrollGoal((g) => ({ line: startLine, top: null, key: g.key + 1 }));
        if (switchToRoller) setActiveTab('select');
        showToast(`Выбран трек: ${trackItem.title}`);
      } else {
        setMissingLyricsNotice(true);
        showToast(`У «${trackItem.title}» нет субтитров — вставьте текст ниже`);
      }
    },
    [updateState, showToast]
  );

  // Auto-select track when opened via /cards?track=<id>
  useEffect(() => {
    if (queryAppliedRef.current) return;
    const trackIdParam = searchParams.get('track');
    if (!trackIdParam) return;

    const fromCurrent =
      currentTrack && String(currentTrack.id) === String(trackIdParam)
        ? {
            id: String(currentTrack.id),
            title: currentTrack.title,
            author: currentTrack.author,
            cover: currentTrack.cover !== DEFAULT_COVER ? currentTrack.cover : null,
            lyricsText: resolveTrackLyricsText(currentTrack),
          }
        : null;

    const match =
      fromCurrent || catalogTracks.find((t) => String(t.id) === String(trackIdParam));

    if (match) {
      queryAppliedRef.current = true;
      queueMicrotask(() => {
        selectAtomGlideTrack(match, { switchToRoller: Boolean(match.lyricsText) });
        if (!match.lyricsText) setActiveTab('source');
      });
    }
  }, [searchParams, currentTrack, catalogTracks, selectAtomGlideTrack]);

  // Auto-save custom song into localStorage automatically when user fills in custom lyrics
  const autoSaveCustomSongIfReady = useCallback((st) => {
    if (!draftHydratedRef.current) return;
    if (st.sourceMode !== 'custom') return;
    if (!st.lyrics || !st.lyrics.trim() || st.lyrics === PLACEHOLDER_LYRICS) return;
    const cleanTitle = st.title === INITIAL_CARD_STATE.title ? '' : st.title;
    const cleanArtist = st.artist === INITIAL_CARD_STATE.artist ? '' : st.artist;
    if (!cleanTitle.trim() && !st.lyrics.trim()) return;
    const next = saveCustomSong({
      id: typeof st.selectedTrackId === 'string' && st.selectedTrackId.startsWith('custom-')
        ? st.selectedTrackId
        : null,
      title: cleanTitle,
      artist: cleanArtist,
      lyrics: st.lyrics,
    });
    setCustomSongs(next);
    if (next[0] && st.selectedTrackId !== next[0].id) {
      setState((prev) => ({ ...prev, selectedTrackId: next[0].id }));
    }
  }, []);

  // Debounced auto-save for custom songs as user types
  useEffect(() => {
    if (!draftHydratedRef.current) return undefined;
    if (state.sourceMode !== 'custom') return undefined;
    if (!state.lyrics || !state.lyrics.trim() || state.lyrics === PLACEHOLDER_LYRICS) return undefined;
    const timer = setTimeout(() => {
      autoSaveCustomSongIfReady(state);
    }, 1000);
    return () => clearTimeout(timer);
  }, [state, autoSaveCustomSongIfReady]);

  const handleLoadCustomSong = (song) => {
    updateState({
      sourceMode: 'custom',
      selectedTrackId: song.id,
      title: song.title,
      artist: song.artist,
      lyrics: song.lyrics,
    });
    rollerScrollTopRef.current = 0;
    setScrollGoal((g) => ({ line: 0, top: null, key: g.key + 1 }));
    setActiveTab('select');
    showToast(`Открыта песня: ${song.title}`);
  };

  const handleDeleteCustomSong = (e, id) => {
    e.stopPropagation();
    setCustomSongs(deleteCustomSong(id));
    showToast('Песня удалена из сохранённых');
  };

  // Canvas 2D rendering with loading indicator on initial paint & slow remote covers/photos
  const renderSeqRef = useRef(0);
  const renderCardNow = useCallback(async ({ showLoader = false } = {}) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const seq = ++renderSeqRef.current;
    let slowTimer = null;
    if (showLoader) {
      setIsCardLoading(true);
    } else {
      slowTimer = setTimeout(() => {
        if (seq === renderSeqRef.current) setIsCardLoading(true);
      }, 140);
    }
    try {
      const res = await renderAtomGlideCard(canvas, state, { scaleMultiplier: 1 });
      if (seq !== renderSeqRef.current) return;
      if (res?.resolvedBotColorMode) {
        setResolvedBotColor(res.resolvedBotColorMode);
      }
    } finally {
      if (slowTimer) clearTimeout(slowTimer);
      if (seq === renderSeqRef.current) {
        setIsCardLoading(false);
      }
    }
  }, [state]);

  useEffect(() => {
    const rafId = requestAnimationFrame(() => renderCardNow());
    return () => cancelAnimationFrame(rafId);
  }, [renderCardNow]);

  useEffect(() => {
    if (typeof document === 'undefined' || !document.fonts) return;
    let cancelled = false;
    const benzinFamily = resolveBenzinFamily();
    Promise.allSettled([
      document.fonts.ready,
      document.fonts.load(`700 48px ${benzinFamily}`),
      document.fonts.load(`500 28px ${benzinFamily}`),
    ]).then(() => {
      if (!cancelled) renderCardNow();
    });
    return () => {
      cancelled = true;
    };
  }, [renderCardNow]);

  // Keyboard ↑ / ↓ stepping
  useEffect(() => {
    const onKeyDown = (e) => {
      if (tutorialOpen) return;
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || document.activeElement?.isContentEditable) return;
      if (activeTab !== 'select') return;
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        rollerRef.current?.stepBy(-1);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        rollerRef.current?.stepBy(1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab, tutorialOpen]);

  // Image file upload (iPhone Safari / Telegram / PC compatible) & Cmd+V paste
  const handleImageFile = useCallback(
    async (file) => {
      if (!file) return;
      const isLikelyImage =
        !file.type ||
        file.type.startsWith('image/') ||
        /\.(jpe?g|png|webp|gif|heic|heif|avif|bmp)$/i.test(file.name || '');

      if (!isLikelyImage) {
        showToast('Выберите изображение (JPG, PNG, HEIC, WebP)');
        return;
      }

      setIsCardLoading(true);
      try {
        const dataUrl = await normalizeUploadedPhotoToDataUrl(file);
        updateState({
          customImageDataUrl: dataUrl,
          imageZoom: 1,
          imageOffsetX: 0,
          imageOffsetY: 0,
        });
        showToast('Фото установлено на фон');
      } catch {
        // Fallback to direct FileReader if Image decode fails
        const reader = new FileReader();
        reader.onload = () => {
          updateState({
            customImageDataUrl: String(reader.result),
            imageZoom: 1,
            imageOffsetX: 0,
            imageOffsetY: 0,
          });
          showToast('Фото установлено на фон');
        };
        reader.onerror = () => {
          setIsCardLoading(false);
          showToast('Не удалось открыть этот формат фото');
        };
        reader.readAsDataURL(file);
      }
    },
    [updateState, showToast]
  );

  useEffect(() => {
    const onPaste = (e) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          e.preventDefault();
          const file = item.getAsFile();
          if (file) handleImageFile(file);
          return;
        }
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [handleImageFile]);

  // Canvas photo pan handlers
  const handleCanvasPointerDown = (e) => {
    if (e.button !== 0) return;
    panStateRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origX: state.imageOffsetX,
      origY: state.imageOffsetY,
      moved: false,
    };
    setIsPanning(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleCanvasPointerMove = (e) => {
    const p = panStateRef.current;
    if (!p) return;
    const dx = e.clientX - p.startX;
    const dy = e.clientY - p.startY;
    if (Math.abs(dx) > 2 || Math.abs(dy) > 2) p.moved = true;
    if (!p.moved) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const scaleX = 200 / Math.max(120, rect.width);
    const scaleY = 200 / Math.max(120, rect.height);
    const nextX = Math.max(-100, Math.min(100, Math.round(p.origX + dx * scaleX)));
    const nextY = Math.max(-100, Math.min(100, Math.round(p.origY + dy * scaleY)));

    updateState((prev) => ({
      ...prev,
      imageZoom: prev.imageZoom < 1.08 ? 1.12 : prev.imageZoom,
      imageOffsetX: nextX,
      imageOffsetY: nextY,
    }));
  };

  const stopCanvasPan = (e) => {
    if (!panStateRef.current) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    panStateRef.current = null;
    setIsPanning(false);
  };

  // High-DPI Export
  const buildExportBlob = async (forcedMime = null) => {
    const offscreen = document.createElement('canvas');
    await renderAtomGlideCard(offscreen, state, { scaleMultiplier: state.exportScale || 1 });
    const mime = forcedMime || (state.exportFormat === 'jpeg' ? 'image/jpeg' : 'image/png');
    const quality = mime === 'image/jpeg' ? 0.94 : undefined;
    return new Promise((resolve) => {
      offscreen.toBlob((blob) => resolve(blob), mime, quality);
    });
  };

  const handleDownload = async () => {
    setIsExporting(true);
    try {
      const blob = await buildExportBlob();
      if (!blob) throw new Error('Export failed');
      const slug = (str) =>
        String(str || '')
          .toLowerCase()
          .replace(/[^a-z0-9а-яё]+/gi, '-')
          .replace(/^-+|-+$/g, '')
          .slice(0, 32);
      const ext = state.exportFormat === 'jpeg' ? 'jpg' : 'png';
      const filename = `${slug(state.title) || 'card'}-${slug(state.artist) || 'atomglide'}.${ext}`;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast(`Карточка сохранена (${ext.toUpperCase()})`);
    } catch {
      showToast('Не удалось сохранить карточку');
    } finally {
      setIsExporting(false);
    }
  };

  const handlePasteLyrics = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text && text.trim()) {
        updateState({ lyrics: text });
        setMissingLyricsNotice(false);
        rollerScrollTopRef.current = 0;
        setScrollGoal((g) => ({ line: 0, top: null, key: g.key + 1 }));
        showToast('Текст вставлен из буфера');
      } else {
        showToast('В буфере нет текста');
      }
    } catch {
      showToast('Вставьте текст через ⌘V / Ctrl+V в поле');
    }
  };

  const handleResetCardStyle = () => {
    updateState((prev) => ({
      ...prev,
      format: INITIAL_CARD_STATE.format,
      botColorMode: INITIAL_CARD_STATE.botColorMode,
      theme: INITIAL_CARD_STATE.theme,
      font: INITIAL_CARD_STATE.font,
      fontSize: INITIAL_CARD_STATE.fontSize,
      lineGap: INITIAL_CARD_STATE.lineGap,
      stripRadius: INITIAL_CARD_STATE.stripRadius,
      textAlign: INITIAL_CARD_STATE.textAlign,
      textPosition: INITIAL_CARD_STATE.textPosition,
      imageZoom: 1,
      imageOffsetX: 0,
      imageOffsetY: 0,
      imageBrightness: 100,
      imageContrast: 104,
      imageBlur: 0,
      imageDim: 10,
      imageVignette: 18,
      filmGrain: 6,
      exportFormat: 'png',
      exportScale: 1,
    }));
    showToast('Настройки карточки сброшены');
  };

  const handleClearCard = () => {
    clearLastDraft();
    rollerScrollTopRef.current = 0;
    setMissingLyricsNotice(false);
    setState((prev) => ({
      ...prev,
      selectedTrackId: null,
      title: INITIAL_CARD_STATE.title,
      artist: INITIAL_CARD_STATE.artist,
      lyrics: INITIAL_CARD_STATE.lyrics,
      selectedLines: INITIAL_CARD_STATE.selectedLines,
      customImageDataUrl: null,
      trackCoverUrl: null,
      backgroundId: 'grad-obsidian',
      imageZoom: 1,
      imageOffsetX: 0,
      imageOffsetY: 0,
    }));
    setScrollGoal((g) => ({ line: 0, top: null, key: g.key + 1 }));
    showToast('Карточка очищена');
  };

  const handleClearSavedTexts = () => {
    setCustomSongs(clearCustomSongs());
    showToast('Сохранённые тексты очищены');
  };

  const handleClearCustomPhoto = () => {
    updateState((prev) => ({
      ...prev,
      customImageDataUrl: null,
      backgroundId: prev.trackCoverUrl ? 'track-cover' : 'grad-obsidian',
      imageZoom: 1,
      imageOffsetX: 0,
      imageOffsetY: 0,
    }));
    showToast('Загруженное фото удалено');
  };

  const handleClearAll = () => {
    clearLastDraft();
    setCustomSongs(clearCustomSongs());
    rollerScrollTopRef.current = 0;
    setMissingLyricsNotice(false);
    setTrackSearch('');
    setState(INITIAL_CARD_STATE);
    setScrollGoal((g) => ({ line: 0, top: null, key: g.key + 1 }));
    showToast('Всё очищено и сброшено');
  };

  const handleRollerScrollTopChange = useCallback(
    (topPx) => {
      rollerScrollTopRef.current = topPx;
      persistDraftDebounced(state, topPx);
    },
    [state, persistDraftDebounced]
  );

  const fmtSpec = ASPECT_FORMATS.find((f) => f.id === state.format) || ASPECT_FORMATS[0];
  const outW = fmtSpec.width * (state.exportScale || 1);
  const outH = fmtSpec.height * (state.exportScale || 1);
  const isTemplateOrEmpty = !state.lyrics.trim() || state.lyrics === PLACEHOLDER_LYRICS;

  const handleOpenInsertText = () => {
    updateState({ sourceMode: 'custom' });
    setHighlightCustomInputs(true);
    setActiveTab('source');
  };

  const handleOpenAtomTracks = () => {
    updateState({ sourceMode: 'atomglide' });
    setActiveTab('source');
  };

  const goToSelectAndScrollTop = useCallback(() => {
    autoSaveCustomSongIfReady(state);
    setActiveTab('select');
    requestAnimationFrame(() => {
      if (shellRef.current) {
        shellRef.current.scrollTo({ top: 0, behavior: 'smooth' });
      }
      rollerRef.current?.refreshGeometry();
    });
  }, [state, autoSaveCustomSongIfReady]);

  return (
    <div
      ref={shellRef}
      className={`${styles.studioShell} ${activeTab === 'source' ? styles.studioShellSourceMobile : ''}`}
    >
      <StudioTopBar
        sourceMode={state.sourceMode}
        isExporting={isExporting}
        onBack={() => router.push('/')}
        onSwitchSource={(mode) => {
          updateState({ sourceMode: mode });
          setActiveTab('source');
        }}
        onOpenTutorial={() => setTutorialOpen(true)}
        onDownload={handleDownload}
      />

      <div className={styles.workspace}>
        <aside className={styles.sidebar}>
          <div className={styles.sidebarTabs} role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'select'}
              className={`${styles.tabBtn} ${activeTab === 'select' ? styles.tabBtnActive : ''} ${
                isTemplateOrEmpty ? styles.tabBtnPulse : ''
              }`}
              onClick={() => setActiveTab('select')}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
                <rect x="3" y="7" width="18" height="10" rx="2" />
                <line x1="7" y1="3" x2="17" y2="3" />
                <line x1="7" y1="21" x2="17" y2="21" />
              </svg>
              <span>Строки</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'source'}
              className={`${styles.tabBtn} ${activeTab === 'source' ? styles.tabBtnActive : ''} ${
                isTemplateOrEmpty && activeTab !== 'source' ? styles.tabBtnPulse : ''
              }`}
              onClick={() => setActiveTab('source')}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
                <path d="M9 18V5l12-2v13" />
                <circle cx="6" cy="18" r="3" />
                <circle cx="18" cy="16" r="3" />
              </svg>
              <span>Треки / Текст</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'style'}
              className={`${styles.tabBtn} ${activeTab === 'style' ? styles.tabBtnActive : ''}`}
              onClick={() => setActiveTab('style')}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
                <rect x="3" y="3" width="18" height="18" rx="3" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <polyline points="21 15 16 10 5 21" />
              </svg>
              <span>Фон и стиль</span>
            </button>
          </div>

          <LyricSelectTab
            visible={activeTab === 'select'}
            rollerRef={rollerRef}
            state={state}
            currentTrack={currentTrack}
            placeholderDefaults={{
              title: INITIAL_CARD_STATE.title,
              artist: INITIAL_CARD_STATE.artist,
            }}
            isTemplateOrEmpty={isTemplateOrEmpty}
            scrollGoal={scrollGoal}
            onUpdateState={updateState}
            onSelectionChange={(lines) => setState((prev) => ({ ...prev, selectedLines: lines }))}
            onScrollTopChange={handleRollerScrollTopChange}
            onScrollLockChange={handleRollerScrollLockChange}
            onInsertTextClick={handleOpenInsertText}
            onPickAtomTrackClick={handleOpenAtomTracks}
            onSelectCurrentTrack={() =>
              currentTrack &&
              selectAtomGlideTrack({
                id: String(currentTrack.id),
                title: currentTrack.title,
                author: currentTrack.author,
                cover: currentTrack.cover !== DEFAULT_COVER ? currentTrack.cover : null,
                lyricsText: resolveTrackLyricsText(currentTrack),
              })
            }
            onGoToSource={() => setActiveTab('source')}
          />

          {activeTab === 'source' && (
            <SourcePickerTab
              state={state}
              placeholderDefaults={{
                title: INITIAL_CARD_STATE.title,
                artist: INITIAL_CARD_STATE.artist,
                lyrics: PLACEHOLDER_LYRICS,
              }}
              highlightInputs={highlightCustomInputs && isTemplateOrEmpty}
              catalogTracks={catalogTracks}
              filteredCatalog={filteredCatalog}
              currentTrack={currentTrack}
              trackSearch={trackSearch}
              onlyWithLyrics={onlyWithLyrics}
              loadingTracks={loadingTracks}
              missingLyricsNotice={missingLyricsNotice}
              customSongs={customSongs}
              onTrackSearchChange={setTrackSearch}
              onOnlyWithLyricsChange={setOnlyWithLyrics}
              onUpdateState={updateState}
              onSelectTrack={selectAtomGlideTrack}
              onSelectCurrentTrack={() =>
                currentTrack &&
                selectAtomGlideTrack({
                  id: String(currentTrack.id),
                  title: currentTrack.title,
                  author: currentTrack.author,
                  cover: currentTrack.cover !== DEFAULT_COVER ? currentTrack.cover : null,
                  lyricsText: resolveTrackLyricsText(currentTrack),
                })
              }
              onPasteLyrics={handlePasteLyrics}
              onLyricsEdit={(val, clearTrackId) => {
                updateState((prev) => ({
                  ...prev,
                  lyrics: val,
                  selectedTrackId:
                    clearTrackId &&
                    !(typeof prev.selectedTrackId === 'string' && prev.selectedTrackId.startsWith('custom-'))
                      ? null
                      : prev.selectedTrackId,
                }));
                rollerScrollTopRef.current = 0;
                setScrollGoal((g) => ({ line: 0, top: null, key: g.key + 1 }));
              }}
              onLoadCustomSong={handleLoadCustomSong}
              onDeleteCustomSong={handleDeleteCustomSong}
              onOpenBackgrounds={() => {
                autoSaveCustomSongIfReady(state);
                setActiveTab('style');
                requestAnimationFrame(() => {
                  shellRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
                });
              }}
              onOpenTutorial={() => setTutorialOpen(true)}
              onGoToSelect={goToSelectAndScrollTop}
            />
          )}

          {activeTab === 'style' && (
            <StyleSettingsTab
              state={state}
              resolvedBotColor={resolvedBotColor}
              customSongsCount={customSongs.length}
              photoInputId={PHOTO_INPUT_ID}
              onUpdateState={updateState}
              onResetCardStyle={handleResetCardStyle}
              onClearCard={handleClearCard}
              onClearSavedTexts={handleClearSavedTexts}
              onClearCustomPhoto={handleClearCustomPhoto}
              onClearAll={handleClearAll}
            />
          )}
        </aside>

        <PreviewStage
          canvasRef={canvasRef}
          state={state}
          photoInputId={PHOTO_INPUT_ID}
          isCardLoading={isCardLoading}
          isPanning={isPanning}
          isDraggingFile={isDraggingFile}
          outW={outW}
          outH={outH}
          onUpdateState={updateState}
          onPointerDown={handleCanvasPointerDown}
          onPointerMove={handleCanvasPointerMove}
          onPointerUp={stopCanvasPan}
          onDoubleClick={() => {
            updateState({ imageZoom: 1, imageOffsetX: 0, imageOffsetY: 0 });
            showToast('Кадрирование сброшено');
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDraggingFile(true);
          }}
          onDragLeave={() => setIsDraggingFile(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDraggingFile(false);
            const f = e.dataTransfer?.files?.[0];
            if (f) handleImageFile(f);
          }}
          onOpenBackgrounds={() => setActiveTab('style')}
        />
      </div>

      {/* Off-screen file input (never floats in Safari/HMR, 100% compatible with iOS Safari label) */}
      <input
        id={PHOTO_INPUT_ID}
        ref={fileInputRef}
        type="file"
        accept="image/*,image/heic,image/heif,.heic,.heif,.jpg,.jpeg,.png,.webp"
        className={styles.srOnlyFileInput}
        style={{
          position: 'fixed',
          top: '-9999px',
          left: '-9999px',
          width: '1px',
          height: '1px',
          opacity: 0,
          pointerEvents: 'none',
          overflow: 'hidden',
          border: 0,
          padding: 0,
          margin: 0,
        }}
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleImageFile(f);
          e.target.value = '';
        }}
      />

      {tutorialOpen && (
        <CardTutorialModal open={tutorialOpen} onClose={() => setTutorialOpen(false)} />
      )}

      <div className={`${styles.toast} ${toastMsg ? styles.toastVisible : ''}`} role="status">
        {toastMsg}
      </div>
    </div>
  );
}
