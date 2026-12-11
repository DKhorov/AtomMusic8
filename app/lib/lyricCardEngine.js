export const DEFAULT_VOLOGDA_LYRICS = `Письма, письма лично на почту ношу.
Словно, я роман с продолженьем пишу.
Знаю, знаю точно, где мой адресат,
В доме, где резной палисад.

Где же моя темноглазая где?
В Вологде-где-где-где,
В Вологде-где,
В доме, где резной палисад.
(Где же моя темноглазая где?
В Вологде-где-где-где,
В Вологде где.)
В доме, где резной палисад.

Шлю я, шлю я ей за пакетом пакет.
Только, только нет мне ни слова в ответ.
Значит, значит надо иметь ей ввиду,
Сам я за ответом приду.

Чтоб ни случилось я к милой приду,
В Вологду-гду-гду-гду,
В Вологду-гду,
Сам я за ответом приду.

Вижу, вижу алые кисти рябин.
Вижу, вижу дом ее номер один.
Вижу, вижу сад со скамьей у ворот.
Город, где судьба меня ждет.

Вот потому-то мила мне всегда
Вологда-гда-гда-гда
Вологда-гда
Город, где судьба меня ждет.`;

export const CARD_BACKGROUNDS = [
  {
    id: 'vologda-twilight',
    name: 'Вологда',
    type: 'image',
    src: '/card-bg/vologda-twilight.jpg',
    thumb: '/card-bg/thumbs/vologda-twilight.jpg',
    isLight: false,
  },
  {
    id: 'bright-clouds',
    name: 'Облака',
    type: 'image',
    src: '/card-bg/bright-clouds.jpg',
    thumb: '/card-bg/thumbs/bright-clouds.jpg',
    isLight: true,
  },
  {
    id: 'snow-morning',
    name: 'Зимний лес',
    type: 'image',
    src: '/card-bg/snow-morning.jpg',
    thumb: '/card-bg/thumbs/snow-morning.jpg',
    isLight: true,
  },
  {
    id: 'alpine-mist',
    name: 'Туман в горах',
    type: 'image',
    src: '/card-bg/alpine-mist.jpg',
    thumb: '/card-bg/thumbs/alpine-mist.jpg',
    isLight: true,
  },
  {
    id: 'midnight-rain',
    name: 'Ночной дождь',
    type: 'image',
    src: '/card-bg/midnight-rain.jpg',
    thumb: '/card-bg/thumbs/midnight-rain.jpg',
    isLight: false,
  },
  {
    id: 'neon-alley',
    name: 'Неон',
    type: 'image',
    src: '/card-bg/neon-alley.jpg',
    thumb: '/card-bg/thumbs/neon-alley.jpg',
    isLight: false,
  },
  {
    id: 'vinyl-warm',
    name: 'Тёплый винил',
    type: 'image',
    src: '/card-bg/vinyl-warm.jpg',
    thumb: '/card-bg/thumbs/vinyl-warm.jpg',
    isLight: false,
  },
  {
    id: 'golden-horizon',
    name: 'Северный закат',
    type: 'image',
    src: '/card-bg/golden-horizon.jpg',
    thumb: '/card-bg/thumbs/golden-horizon.jpg',
    isLight: false,
  },
  {
    id: 'solid-white',
    name: 'Белый лист',
    type: 'gradient',
    colors: ['#FFFFFF', '#F7F7F8'],
    angle: 180,
    css: 'linear-gradient(180deg, #ffffff 0%, #f5f5f7 100%)',
    isLight: true,
  },
  {
    id: 'grad-cream',
    name: 'Сливочный',
    type: 'gradient',
    colors: ['#F7F2E9', '#E6DBC9'],
    angle: 145,
    css: 'linear-gradient(145deg, #f7f2e9 0%, #e6dbc9 100%)',
    isLight: true,
  },
  {
    id: 'grad-sky',
    name: 'Серебро',
    type: 'gradient',
    colors: ['#E6EDF7', '#B8C7DE', '#8F9FBB'],
    angle: 155,
    css: 'linear-gradient(155deg, #e6edf7 0%, #b8c7de 55%, #8f9fbb 100%)',
    isLight: true,
  },
  {
    id: 'grad-obsidian',
    name: 'Atom Classic Obsidian',
    type: 'gradient',
    group: 'bot',
    colors: ['#23242C', '#121318', '#07070A'],
    angle: 145,
    css: 'linear-gradient(145deg, #23242c 0%, #121318 55%, #07070a 100%)',
    isLight: false,
  },
  {
    id: 'grad-midnight',
    name: 'Atom Classic Blue',
    type: 'gradient',
    group: 'bot',
    colors: ['#102544', '#161436', '#08080F'],
    angle: 140,
    css: 'linear-gradient(140deg, #102544 0%, #161436 52%, #08080f 100%)',
    isLight: false,
  },
  {
    id: 'grad-velvet',
    name: 'Atom Classic Red',
    type: 'gradient',
    group: 'bot',
    colors: ['#561F29', '#25121B', '#0D090D'],
    angle: 135,
    css: 'linear-gradient(135deg, #561f29 0%, #25121b 55%, #0d090d 100%)',
    isLight: false,
  },
  {
    id: 'grad-emerald',
    name: 'Atom Classic Green',
    type: 'gradient',
    group: 'bot',
    colors: ['#113834', '#0C1E22', '#070B0E'],
    angle: 145,
    css: 'linear-gradient(145deg, #113834 0%, #0c1e22 55%, #070b0e 100%)',
    isLight: false,
  },
];

export const ASPECT_FORMATS = [
  { id: 'square', label: '1:1', name: 'Карточка', width: 1080, height: 1080 },
  { id: 'portrait', label: '4:5', name: 'Пост', width: 1080, height: 1350 },
  { id: 'wide', label: '16:9', name: 'Экран', width: 1920, height: 1080 },
];

export const CARD_THEMES = [
  {
    id: 'classic',
    name: 'Белые',
    swatch: '#FFFFFF',
    swatchAccent: '#000000',
    stripBg: '#FFFFFF',
    stripText: '#0A0A0C',
    stripBorder: null,
    footerBg: '#000000',
    footerTitle: '#FFFFFF',
    footerArtist: 'rgba(255, 255, 255, 0.88)',
    logoColor: '#FFFFFF',
  },
  {
    id: 'dark-strips',
    name: 'Тёмные',
    swatch: '#0D0D10',
    swatchAccent: '#FFFFFF',
    stripBg: '#09090C',
    stripText: '#FFFFFF',
    stripBorder: 'rgba(255, 255, 255, 0.12)',
    footerBg: '#000000',
    footerTitle: '#FFFFFF',
    footerArtist: 'rgba(255, 255, 255, 0.88)',
    logoColor: '#FFFFFF',
  },
  {
    id: 'glass',
    name: 'Стекло',
    swatch: '#E5E7EB',
    swatchAccent: '#18181B',
    stripBg: 'rgba(255, 255, 255, 0.86)',
    stripText: '#09090B',
    stripBorder: 'rgba(255, 255, 255, 0.55)',
    footerBg: '#000000',
    footerTitle: '#FFFFFF',
    footerArtist: 'rgba(255, 255, 255, 0.86)',
    logoColor: '#FFFFFF',
  },
  {
    id: 'cream',
    name: 'Винил',
    swatch: '#F3ECE0',
    swatchAccent: '#14110F',
    stripBg: '#F4EDE1',
    stripText: '#14110F',
    stripBorder: null,
    footerBg: '#0E0C0A',
    footerTitle: '#F6F0E6',
    footerArtist: 'rgba(246, 240, 230, 0.8)',
    logoColor: '#F6F0E6',
  },
  {
    id: 'clean-text',
    name: 'Без плашек',
    swatch: '#3F3F46',
    swatchAccent: '#FAFAFA',
    stripBg: null,
    stripText: 'auto',
    stripBorder: null,
    footerBg: '#000000',
    footerTitle: '#FFFFFF',
    footerArtist: 'rgba(255, 255, 255, 0.88)',
    logoColor: '#FFFFFF',
  },
];

export const LYRIC_FONTS = [
  { id: 'benzin', name: 'Benzin', weight: 500 },
  { id: 'benzin-bold', name: 'Benzin Bold', weight: 700 },
  { id: 'sf-rounded', name: 'SF Pro', weight: 600 },
];

export function cleanLyricLine(raw) {
  if (!raw) return '';
  let text = String(raw).trim();
  text = text.replace(/^\((.*)\)$/, '$1').replace(/[()]/g, '');
  text = text.replace(/[-–—]+/g, ' ');
  text = text.replace(/[.,!?;:"«»„“]+/g, '');
  text = text.replace(/\s{2,}/g, ' ').trim();
  return text;
}

export function lyricsArrayToPlainText(lyricsArr) {
  if (!Array.isArray(lyricsArr) || lyricsArr.length === 0) return '';
  const SKIP = new Set(['начало', 'atomglide music', '...', '…', '♪', '♫', '']);
  const out = [];
  let prevTime = null;

  for (const item of lyricsArr) {
    const rawText = typeof item === 'string' ? item : item?.text || '';
    const trimmed = String(rawText).trim();
    if (SKIP.has(trimmed.toLowerCase())) continue;

    const time = typeof item === 'object' && item !== null ? Number(item.time) : NaN;
    if (Number.isFinite(time) && prevTime !== null && time - prevTime > 9 && out.length > 0 && out[out.length - 1] !== '') {
      out.push('');
    }
    if (Number.isFinite(time)) prevTime = time;
    out.push(trimmed);
  }

  return out.join('\n').trim();
}

/**
 * Converts AtomGlide remote storage/api URLs into same-origin proxied paths
 * (via next.config.ts rewrites) so Canvas getImageData & toBlob never hit CORS tainting.
 */
export function toCanvasSafeImageUrl(url) {
  if (!url) return '';
  if (url.startsWith('data:') || url.startsWith('blob:') || url.startsWith('/')) {
    return url;
  }
  try {
    const parsed = new URL(url);
    if (
      (parsed.hostname === 'atomglide.of.by' || parsed.hostname === 'api.atomglide.of.by') &&
      (parsed.pathname.startsWith('/api/') || parsed.pathname.startsWith('/storage/'))
    ) {
      return `${parsed.pathname}${parsed.search}`;
    }
  } catch {
    // ignore invalid URL
  }
  return url;
}

const imageCache = new Map();
let grainPatternCanvas = null;

function getGrainCanvas() {
  if (grainPatternCanvas) return grainPatternCanvas;
  if (typeof document === 'undefined') return null;
  const size = 180;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const imgData = ctx.createImageData(size, size);
  const data = imgData.data;
  for (let i = 0; i < data.length; i += 4) {
    const v = Math.random() > 0.5 ? 255 : 0;
    data[i] = v;
    data[i + 1] = v;
    data[i + 2] = v;
    data[i + 3] = Math.floor(Math.random() * 52);
  }
  ctx.putImageData(imgData, 0, 0);
  grainPatternCanvas = c;
  return c;
}

export function loadCanvasImage(src) {
  if (!src || typeof window === 'undefined') return Promise.resolve(null);
  const safeSrc = toCanvasSafeImageUrl(src);
  if (imageCache.has(safeSrc)) {
    return imageCache.get(safeSrc);
  }
  const promise = new Promise((resolve) => {
    const img = new window.Image();
    if (!safeSrc.startsWith('data:') && !safeSrc.startsWith('blob:')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => resolve(img);
    img.onerror = () => {
      imageCache.delete(safeSrc);
      resolve(null);
    };
    img.src = safeSrc;
  });
  imageCache.set(safeSrc, promise);
  return promise;
}

export function resolveBenzinFamily() {
  if (typeof window === 'undefined') return '"Benzin", sans-serif';
  const rootVal = getComputedStyle(document.documentElement).getPropertyValue('--font-benzin').trim();
  if (rootVal) {
    return `${rootVal}, "Benzin", sans-serif`;
  }
  const bodyFont = getComputedStyle(document.body).fontFamily;
  if (bodyFont && bodyFont.length > 0) {
    return bodyFont;
  }
  return '"Benzin", sans-serif';
}

function resolveFontFamily(fontId, benzinFamily) {
  if (fontId === 'sf-rounded') {
    return 'ui-rounded, "SF Pro Rounded", "SF Pro Display", -apple-system, BlinkMacSystemFont, sans-serif';
  }
  return benzinFamily;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  if (radius <= 0.5) {
    ctx.rect(x, y, w, h);
  } else {
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
    ctx.lineTo(x + w, y + h - radius);
    ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
    ctx.lineTo(x + radius, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
  }
  ctx.closePath();
}

function drawCoverImage(ctx, img, rect, { zoom = 1, offsetX = 0, offsetY = 0, blur = 0, brightness = 100, contrast = 100 }) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(rect.x, rect.y, rect.w, rect.h);
  ctx.clip();

  const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight);
  const rectRatio = rect.w / Math.max(1, rect.h);

  let baseW;
  let baseH;
  if (imgRatio > rectRatio) {
    baseH = rect.h;
    baseW = rect.h * imgRatio;
  } else {
    baseW = rect.w;
    baseH = rect.w / imgRatio;
  }

  const blurOverscan = blur > 0 ? 1 + (blur * 2.5) / Math.min(rect.w, rect.h) : 1;
  const drawW = baseW * zoom * blurOverscan;
  const drawH = baseH * zoom * blurOverscan;

  const extraX = Math.max(0, (drawW - rect.w) * 0.5);
  const extraY = Math.max(0, (drawH - rect.h) * 0.5);

  const shiftX = (offsetX / 100) * Math.max(extraX, rect.w * 0.18 * (zoom - 1));
  const shiftY = (offsetY / 100) * Math.max(extraY, rect.h * 0.18 * (zoom - 1));

  const drawX = rect.x + (rect.w - drawW) * 0.5 + shiftX;
  const drawY = rect.y + (rect.h - drawH) * 0.5 + shiftY;

  const filters = [];
  if (brightness !== 100) filters.push(`brightness(${brightness}%)`);
  if (contrast !== 100) filters.push(`contrast(${contrast}%)`);
  if (blur > 0) filters.push(`blur(${blur}px)`);
  if (filters.length > 0 && 'filter' in ctx) {
    ctx.filter = filters.join(' ');
  }

  ctx.drawImage(img, drawX, drawY, drawW, drawH);
  ctx.filter = 'none';
  ctx.restore();
}

function drawGradientRect(ctx, colors, angleDeg, rect) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  const cx = rect.x + rect.w / 2;
  const cy = rect.y + rect.h / 2;
  const r = Math.hypot(rect.w, rect.h) / 2;
  const x0 = cx - Math.cos(rad) * r;
  const y0 = cy - Math.sin(rad) * r;
  const x1 = cx + Math.cos(rad) * r;
  const y1 = cy + Math.sin(rad) * r;

  const grad = ctx.createLinearGradient(x0, y0, x1, y1);
  colors.forEach((col, i) => {
    grad.addColorStop(i / Math.max(1, colors.length - 1), col);
  });
  ctx.fillStyle = grad;
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
}

/**
 * Samples perceptual relative luminance (0..1) of a rectangle directly from rendered canvas pixels.
 * Automatically scales logical coords by scaleMultiplier.
 */
function sampleRegionLuminance(ctx, x, y, w, h, scaleMultiplier, fallbackIsLight) {
  try {
    const sx = Math.max(0, Math.floor(x * scaleMultiplier));
    const sy = Math.max(0, Math.floor(y * scaleMultiplier));
    const sw = Math.max(1, Math.min(ctx.canvas.width - sx, Math.ceil(w * scaleMultiplier)));
    const sh = Math.max(1, Math.min(ctx.canvas.height - sy, Math.ceil(h * scaleMultiplier)));
    if (sw <= 0 || sh <= 0) return fallbackIsLight ? 0.85 : 0.15;

    const { data } = ctx.getImageData(sx, sy, sw, sh);
    const step = Math.max(1, Math.floor(data.length / 4 / 600)) * 4;
    let sum = 0;
    let count = 0;
    for (let i = 0; i < data.length; i += step) {
      const lum = (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255;
      sum += lum;
      count++;
    }
    return count > 0 ? sum / count : (fallbackIsLight ? 0.85 : 0.15);
  } catch {
    return fallbackIsLight ? 0.85 : 0.15;
  }
}

function wrapTextToLines(ctx, text, maxWidth) {
  if (!text) return [];
  if (ctx.measureText(text).width <= maxWidth) return [text];

  const words = text.split(/\s+/);
  const lines = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth || !current) {
      current = candidate;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/**
 * Shrinks font size smoothly down to minSize, and if text STILL overflows maxWidth,
 * cleanly truncates with an ellipsis "…" so it never collides with the logo.
 */
export function fitTextToWidth(ctx, text, { maxWidth, maxSize, minSize, weight, fontFamily }) {
  const clean = String(text || '').trim();
  if (!clean) return { text: '', fontSize: maxSize };

  let size = maxSize;
  ctx.font = `${weight} ${size}px ${fontFamily}`;

  while (ctx.measureText(clean).width > maxWidth && size > minSize) {
    size = Math.max(minSize, size - 2);
    ctx.font = `${weight} ${size}px ${fontFamily}`;
  }

  if (ctx.measureText(clean).width <= maxWidth) {
    return { text: clean, fontSize: size };
  }

  // Still too wide at minimum readable size -> graceful ellipsis truncation
  const ellipsis = '…';
  let lo = 1;
  let hi = clean.length;
  let best = clean.slice(0, 1) + ellipsis;

  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    const candidate = clean.slice(0, mid).trimEnd() + ellipsis;
    if (ctx.measureText(candidate).width <= maxWidth) {
      best = candidate;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }

  return { text: best, fontSize: size };
}

/**
 * Draws the official AtomGlide Music 5-bar waveform logo (/7.png),
 * with a pixel-identical vector fallback if the PNG isn't ready yet.
 */
function drawAtomGlideWaveformLogo(ctx, { logoImg, rightX, centerY, targetH, color = '#FFFFFF' }) {
  if (logoImg && logoImg.naturalWidth > 0 && logoImg.naturalHeight > 0) {
    const aspect = logoImg.naturalWidth / logoImg.naturalHeight;
    const drawH = targetH;
    const drawW = drawH * aspect;
    const drawX = rightX - drawW;
    const drawY = centerY - drawH * 0.5;
    ctx.drawImage(logoImg, drawX, drawY, drawW, drawH);
    return drawW;
  }

  // Exact vector fallback matching /7.png proportions (5 vertical rounded pills)
  const heights = [0.41, 0.71, 1.0, 0.52, 0.71];
  const barW = targetH * 0.145;
  const gap = targetH * 0.085;
  const totalW = heights.length * barW + (heights.length - 1) * gap;
  const startX = rightX - totalW;

  ctx.save();
  ctx.fillStyle = color;
  heights.forEach((hRatio, idx) => {
    const bh = targetH * hRatio;
    const bx = startX + idx * (barW + gap);
    const by = centerY - bh * 0.5;
    drawRoundedRect(ctx, bx, by, barW, bh, barW * 0.5);
    ctx.fill();
  });
  ctx.restore();
  return totalW;
}

export function getCardLayout(state) {
  const formatSpec = ASPECT_FORMATS.find((f) => f.id === state.format) || ASPECT_FORMATS[0];
  const W = formatSpec.width;
  const H = formatSpec.height;

  const footerH =
    state.format === 'wide' ? 192 :
    state.format === 'portrait' ? 218 :
    212;
  const photoH = H - footerH;

  const cardRect = { x: 0, y: 0, w: W, h: H };
  const photoRect = { x: 0, y: 0, w: W, h: photoH };
  const footerRect = { x: 0, y: photoH, w: W, h: footerH };

  return { W, H, cardRect, photoRect, footerRect };
}

export async function renderAtomGlideCard(canvas, state, { scaleMultiplier = 1 } = {}) {
  const layout = getCardLayout(state);
  const { W, H, cardRect, photoRect, footerRect } = layout;

  const targetW = Math.round(W * scaleMultiplier);
  const targetH = Math.round(H * scaleMultiplier);

  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }

  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.save();
  ctx.scale(scaleMultiplier, scaleMultiplier);

  const benzinFamily = resolveBenzinFamily();
  const theme = CARD_THEMES.find((t) => t.id === state.theme) || CARD_THEMES[0];
  const fontSpec = LYRIC_FONTS.find((f) => f.id === state.font) || LYRIC_FONTS[0];
  const lyricFontFamily = resolveFontFamily(fontSpec.id, benzinFamily);
  const bgSpec = CARD_BACKGROUNDS.find((b) => b.id === state.backgroundId) || CARD_BACKGROUNDS[0];

  // Resolve active background image & official /7.png logo in parallel
  let imageSrc = null;
  let fallbackIsLight = Boolean(bgSpec.isLight);

  if (state.customImageDataUrl) {
    imageSrc = state.customImageDataUrl;
    fallbackIsLight = false;
  } else if (state.backgroundId === 'track-cover' && state.trackCoverUrl) {
    imageSrc = state.trackCoverUrl;
    fallbackIsLight = false;
  } else if (bgSpec.type === 'image') {
    imageSrc = bgSpec.src;
  }

  const [loadedImg, logoImg] = await Promise.all([
    imageSrc ? loadCanvasImage(imageSrc) : Promise.resolve(null),
    loadCanvasImage('/7.png'),
  ]);

  // 1. Base outer canvas fill
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, W, H);

  // 2. Photo / Backdrop Area
  if (loadedImg) {
    drawCoverImage(ctx, loadedImg, photoRect, {
      zoom: state.imageZoom,
      offsetX: state.imageOffsetX,
      offsetY: state.imageOffsetY,
      blur: state.imageBlur,
      brightness: state.imageBrightness,
      contrast: state.imageContrast,
    });
  } else if (bgSpec.type === 'gradient') {
    drawGradientRect(ctx, bgSpec.colors, bgSpec.angle, photoRect);
  } else {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(photoRect.x, photoRect.y, photoRect.w, photoRect.h);
  }

  // 3. Dim, Vignette & Optional Grain inside photo area
  ctx.save();
  ctx.beginPath();
  ctx.rect(photoRect.x, photoRect.y, photoRect.w, photoRect.h);
  ctx.clip();

  if (state.imageDim > 0) {
    ctx.fillStyle = `rgba(0, 0, 0, ${(state.imageDim / 100).toFixed(3)})`;
    ctx.fillRect(photoRect.x, photoRect.y, photoRect.w, photoRect.h);
  }

  if (state.imageVignette > 0) {
    const vigAlpha = (state.imageVignette / 100) * 0.68;
    const cx = photoRect.x + photoRect.w * 0.5;
    const cy = photoRect.y + photoRect.h * 0.45;
    const outerR = Math.hypot(photoRect.w, photoRect.h) * 0.62;
    const radial = ctx.createRadialGradient(cx, cy, outerR * 0.25, cx, cy, outerR);
    radial.addColorStop(0, 'rgba(0,0,0,0)');
    radial.addColorStop(1, `rgba(0,0,0,${vigAlpha.toFixed(3)})`);
    ctx.fillStyle = radial;
    ctx.fillRect(photoRect.x, photoRect.y, photoRect.w, photoRect.h);
  }

  if (state.filmGrain > 0) {
    const grainCanvas = getGrainCanvas();
    if (grainCanvas) {
      const pattern = ctx.createPattern(grainCanvas, 'repeat');
      if (pattern) {
        ctx.globalAlpha = (state.filmGrain / 100) * 0.68;
        ctx.fillStyle = pattern;
        ctx.fillRect(photoRect.x, photoRect.y, photoRect.w, photoRect.h);
        ctx.globalAlpha = 1;
      }
    }
  }

  const s = Math.min(photoRect.w, 1280) / 1080;
  const padX = Math.round(photoRect.w * 0.056);

  // 4. TOP-RIGHT @atomusic_bot TAG (ALWAYS VISIBLE) WITH REAL PIXEL LUMINANCE AUTO-CONTRAST
  const botHandle = '@atomusic_bot';
  let resolvedBotColorMode = 'light';
  let sampledTopLuminance = fallbackIsLight ? 0.9 : 0.15;

  {
    const botFontSize = Math.round(31 * s);
    ctx.font = `700 ${botFontSize}px ${benzinFamily}`;
    const botTextW = ctx.measureText(botHandle).width;
    const botRightX = photoRect.x + photoRect.w - padX;
    const botTopY = photoRect.y + Math.round(52 * s);

    sampledTopLuminance = sampleRegionLuminance(
      ctx,
      botRightX - botTextW - 10 * s,
      botTopY - 6 * s,
      botTextW + 20 * s,
      botFontSize + 14 * s,
      scaleMultiplier,
      fallbackIsLight
    );

    if (state.botColorMode === 'dark') {
      resolvedBotColorMode = 'dark';
    } else if (state.botColorMode === 'light') {
      resolvedBotColorMode = 'light';
    } else {
      // Auto: light background -> dark bot handle; dark background -> light bot handle!
      resolvedBotColorMode = sampledTopLuminance >= 0.54 ? 'dark' : 'light';
    }

    ctx.save();
    ctx.font = `700 ${botFontSize}px ${benzinFamily}`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.fillStyle = resolvedBotColorMode === 'dark' ? '#09090B' : '#FFFFFF';
    if (resolvedBotColorMode === 'light' && sampledTopLuminance > 0.28) {
      ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
      ctx.shadowBlur = 10 * s;
    }
    ctx.fillText(botHandle, botRightX, botTopY);
    ctx.restore();
  }

  // 5. LYRIC HIGHLIGHT STRIPS (inside photo area) — never show stale strips if lyrics text is empty
  const hasLyricsSource = typeof state.lyrics === 'string' && state.lyrics.trim().length > 0;
  const rawSelected = hasLyricsSource && Array.isArray(state.selectedLines) ? state.selectedLines : [];
  const processedRaw = rawSelected.map((line) => {
    if (!line || !line.trim()) return '';
    return state.cleanPunctuation ? cleanLyricLine(line) : line.trim();
  });

  let startIdx = 0;
  let endIdx = processedRaw.length - 1;
  while (startIdx <= endIdx && !processedRaw[startIdx]) startIdx++;
  while (endIdx >= startIdx && !processedRaw[endIdx]) endIdx--;
  const activeLines = startIdx <= endIdx ? processedRaw.slice(startIdx, endIdx + 1) : [];

  if (activeLines.length > 0) {
    let fontSize = Math.round(state.fontSize * s);
    const computeBlocks = (fs) => {
      const stripPadX = theme.stripBg ? Math.round(fs * 0.38) : 0;
      const stripHeight = Math.round(fs * 1.5);
      const gap = Math.round(state.lineGap * (fs / Math.max(1, state.fontSize * s)) * s);
      const stanzaGap = Math.round(stripHeight * 0.38);
      const maxTextW = photoRect.w - padX * 2 - stripPadX * 2;

      ctx.font = `${fontSpec.weight} ${fs}px ${lyricFontFamily}`;
      const blocks = [];
      for (const line of activeLines) {
        if (!line) {
          if (blocks.length > 0 && blocks[blocks.length - 1].type !== 'spacer') {
            blocks.push({ type: 'spacer', height: stanzaGap });
          }
          continue;
        }
        const wrapped = wrapTextToLines(ctx, line, maxTextW);
        for (const wLine of wrapped) {
          const textW = ctx.measureText(wLine).width;
          blocks.push({
            type: 'line',
            text: wLine,
            textW,
            boxW: Math.min(photoRect.w - padX * 2, textW + stripPadX * 2),
            boxH: stripHeight,
          });
        }
      }

      let totalH = 0;
      blocks.forEach((b, i) => {
        totalH += b.type === 'spacer' ? b.height : b.boxH;
        if (i < blocks.length - 1 && b.type === 'line' && blocks[i + 1].type === 'line') {
          totalH += gap;
        }
      });
      return { blocks, totalH, stripPadX, stripHeight, gap };
    };

    // Leave clean headroom below @atomusic_bot
    const topSafeClearance = Math.round(112 * s);
    const maxAvailH = photoRect.h - topSafeClearance - Math.round(54 * s);
    let measured = computeBlocks(fontSize);
    while (measured.totalH > maxAvailH && fontSize > Math.round(20 * s)) {
      fontSize -= 2;
      measured = computeBlocks(fontSize);
    }

    const { blocks, totalH, stripPadX, gap } = measured;
    const bottomMargin = Math.round(48 * s);

    let cursorY;
    if (state.textPosition === 'top') {
      cursorY = photoRect.y + topSafeClearance;
    } else if (state.textPosition === 'middle') {
      cursorY = photoRect.y + Math.max(topSafeClearance, Math.round((photoRect.h - totalH) * 0.52));
    } else {
      cursorY = photoRect.y + photoRect.h - bottomMargin - totalH;
    }

    // If clean-text (no strips), sample luminance behind text zone for automatic crisp legibility!
    let autoTextColor = theme.stripText;
    if (theme.stripText === 'auto') {
      const textZoneLum = sampleRegionLuminance(
        ctx,
        photoRect.x + padX,
        cursorY,
        photoRect.w - padX * 2,
        totalH,
        scaleMultiplier,
        fallbackIsLight
      );
      autoTextColor = textZoneLum >= 0.54 ? '#09090B' : '#FFFFFF';
    }

    ctx.font = `${fontSpec.weight} ${fontSize}px ${lyricFontFamily}`;
    ctx.textBaseline = 'middle';
    const radius = Math.round(state.stripRadius * s);

    blocks.forEach((block, i) => {
      if (block.type === 'spacer') {
        cursorY += block.height;
        return;
      }

      let boxX = photoRect.x + padX;
      if (state.textAlign === 'center') {
        boxX = photoRect.x + Math.round((photoRect.w - block.boxW) * 0.5);
      }

      if (theme.stripBg) {
        ctx.save();
        if (state.theme === 'glass' || state.theme === 'dark-strips') {
          ctx.shadowColor = 'rgba(0, 0, 0, 0.32)';
          ctx.shadowBlur = 16 * s;
          ctx.shadowOffsetY = 4 * s;
        } else if (fallbackIsLight && state.theme === 'classic') {
          // Subtle crisp edge shadow if white strip is placed over a bright/white backdrop
          ctx.shadowColor = 'rgba(0, 0, 0, 0.08)';
          ctx.shadowBlur = 12 * s;
          ctx.shadowOffsetY = 2 * s;
        }
        drawRoundedRect(ctx, boxX, cursorY, block.boxW, block.boxH, radius);
        ctx.fillStyle = theme.stripBg;
        ctx.fill();
        ctx.restore();

        if (theme.stripBorder) {
          ctx.save();
          drawRoundedRect(ctx, boxX, cursorY, block.boxW, block.boxH, radius);
          ctx.strokeStyle = theme.stripBorder;
          ctx.lineWidth = Math.max(1, 1.5 * s);
          ctx.stroke();
          ctx.restore();
        }
      }

      ctx.save();
      ctx.fillStyle = autoTextColor;
      if (!theme.stripBg && autoTextColor === '#FFFFFF') {
        ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
        ctx.shadowBlur = 16 * s;
        ctx.shadowOffsetY = 2 * s;
      }
      ctx.textAlign = state.textAlign === 'center' ? 'center' : 'left';
      const textX = state.textAlign === 'center' ? boxX + block.boxW * 0.5 : boxX + stripPadX;
      const textY = cursorY + block.boxH * 0.5 + fontSize * 0.025;
      ctx.fillText(block.text, textX, textY);
      ctx.restore();

      cursorY += block.boxH;
      if (i < blocks.length - 1 && blocks[i + 1].type === 'line') {
        cursorY += gap;
      }
    });
  }

  ctx.restore(); // end photo clip

  // 6. SIGNATURE ATOMGLIDE BLACK FOOTER BAR (matching reference photo!)
  ctx.fillStyle = theme.footerBg;
  ctx.fillRect(footerRect.x, footerRect.y, footerRect.w, footerRect.h);

  const footerScale = Math.min(cardRect.w, 1280) / 1080;
  const footerPadX = Math.round(cardRect.w * 0.056);
  const footerCenterY = footerRect.y + footerRect.h * 0.5;

  // Right side: Official AtomGlide 5-bar waveform logo (/7.png)
  const logoTargetH = Math.round(78 * footerScale);
  const logoW = drawAtomGlideWaveformLogo(ctx, {
    logoImg,
    rightX: footerRect.x + footerRect.w - footerPadX,
    centerY: footerCenterY,
    targetH: logoTargetH,
    color: theme.logoColor,
  });

  // Left side: BIG BOLD BENZIN Track Title + clean Medium Benzin Artist underneath
  const safeGap = Math.round(48 * footerScale);
  const maxMetaW = Math.max(180, footerRect.w - footerPadX * 2 - logoW - safeGap);

  const titleRaw = (state.title || '').trim();
  const artistRaw = (state.artist || '').trim();

  const fittedTitle = fitTextToWidth(ctx, titleRaw, {
    maxWidth: maxMetaW,
    maxSize: Math.round(68 * footerScale),
    minSize: Math.round(32 * footerScale),
    weight: 700,
    fontFamily: benzinFamily,
  });

  const fittedArtist = fitTextToWidth(ctx, artistRaw, {
    maxWidth: maxMetaW,
    maxSize: Math.round(25 * footerScale),
    minSize: Math.round(17 * footerScale),
    weight: 500,
    fontFamily: benzinFamily,
  });

  const metaLeftX = footerRect.x + footerPadX;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  if (fittedTitle.text && fittedArtist.text) {
    const gapBetween = Math.round(12 * footerScale);
    const blockH = fittedTitle.fontSize + gapBetween + fittedArtist.fontSize;
    const blockTop = footerCenterY - blockH * 0.5;

    ctx.font = `700 ${fittedTitle.fontSize}px ${benzinFamily}`;
    ctx.fillStyle = theme.footerTitle;
    ctx.fillText(fittedTitle.text, metaLeftX, blockTop + fittedTitle.fontSize * 0.5);

    ctx.font = `500 ${fittedArtist.fontSize}px ${benzinFamily}`;
    ctx.fillStyle = theme.footerArtist;
    ctx.fillText(
      fittedArtist.text,
      metaLeftX,
      blockTop + fittedTitle.fontSize + gapBetween + fittedArtist.fontSize * 0.52
    );
  } else if (fittedTitle.text || fittedArtist.text) {
    const solo = fittedTitle.text ? fittedTitle : fittedArtist;
    const w = fittedTitle.text ? 700 : 500;
    ctx.font = `${w} ${solo.fontSize}px ${benzinFamily}`;
    ctx.fillStyle = theme.footerTitle;
    ctx.fillText(solo.text, metaLeftX, footerCenterY);
  }

  ctx.restore();
  return {
    layout,
    resolvedBotColorMode,
    sampledTopLuminance,
  };
}
