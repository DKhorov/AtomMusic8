"use client";
import { useState } from 'react';
import { CARD_BACKGROUNDS } from '../../lib/lyricCardEngine';
import styles from './LyricCardStudio.module.css';

export default function BackgroundSettings({ state, photoInputId, onUpdateState }) {
  const [paramsOpen, setParamsOpen] = useState(false);
  const mainBackgrounds = CARD_BACKGROUNDS.filter((bg) => bg.group !== 'bot');
  const botBackgrounds = CARD_BACKGROUNDS.filter((bg) => bg.group === 'bot');

  const renderBgButton = (bg) => {
    const active = !state.customImageDataUrl && state.backgroundId === bg.id;
    return (
      <button
        key={bg.id}
        type="button"
        className={`${styles.bgThumb} ${active ? styles.bgThumbActive : ''}`}
        style={{
          backgroundImage: bg.type === 'image' ? `url("${bg.thumb || bg.src}")` : bg.css,
        }}
        onClick={() =>
          onUpdateState({
            backgroundId: bg.id,
            customImageDataUrl: null,
            imageZoom: 1,
            imageOffsetX: 0,
            imageOffsetY: 0,
            imageDim: bg.isLight ? 0 : 10,
            imageVignette: bg.isLight ? 0 : 18,
          })
        }
      >
        {bg.isLight && <i className={styles.bgLightDot} title="Светлый фон — ник бота станет тёмным" />}
        <span>{bg.name}</span>
      </button>
    );
  };

  return (
    <div className={styles.styleSection}>
      <div className={styles.sectionHead}>
        <h3>Фоны ({mainBackgrounds.length + (state.trackCoverUrl ? 1 : 0)})</h3>
        <button
          type="button"
          className={styles.linkBtn}
          onClick={() =>
            onUpdateState({
              imageZoom: 1,
              imageOffsetX: 0,
              imageOffsetY: 0,
              imageBrightness: 100,
              imageBlur: 0,
              imageDim: 10,
              imageVignette: 18,
              filmGrain: 6,
            })
          }
        >
          Сбросить кадр
        </button>
      </div>

      <label htmlFor={photoInputId} className={styles.uploadDropzone}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <polyline points="21 15 16 10 5 21" />
        </svg>
        <div className={styles.dropzoneText}>
          <strong>Выбрать фото из галереи или с ПК</strong>
          <span>Нажмите, перетащите или вставьте ⌘V</span>
        </div>
      </label>

      <div className={styles.bgGrid}>
        {state.trackCoverUrl && (
          <button
            type="button"
            className={`${styles.bgThumb} ${
              !state.customImageDataUrl && state.backgroundId === 'track-cover'
                ? styles.bgThumbActive
                : ''
            }`}
            style={{ backgroundImage: `url("${state.trackCoverUrl}")` }}
            onClick={() =>
              onUpdateState({
                backgroundId: 'track-cover',
                customImageDataUrl: null,
                imageZoom: 1,
                imageOffsetX: 0,
                imageOffsetY: 0,
              })
            }
          >
            <span>Обложка трека</span>
          </button>
        )}

        {mainBackgrounds.map(renderBgButton)}
      </div>

      <div className={styles.subSectionHead}>
        <h4>Фоны из бота ({botBackgrounds.length})</h4>
      </div>

      <div className={styles.bgGrid}>
        {botBackgrounds.map(renderBgButton)}
      </div>

      {/* Collapsible Photoshop-style Background Parameters Panel */}
      <div className={styles.collapsiblePanel}>
        <button
          type="button"
          className={styles.collapsibleHeader}
          aria-expanded={paramsOpen}
          onClick={() => setParamsOpen((v) => !v)}
        >
          <span className={styles.collapsibleTitle}>
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={`${styles.collapsibleChevron} ${paramsOpen ? styles.collapsibleChevronOpen : ''}`}
            >
              <polyline points="9 18 15 12 9 6" />
            </svg>
            <span>Параметры фона</span>
          </span>
          <span className={styles.collapsibleHint}>
            {paramsOpen ? 'Свернуть' : 'Масштаб, свет, блюр'}
          </span>
        </button>

        {paramsOpen && (
          <div className={styles.collapsibleBody}>
            <div className={styles.slidersStack}>
              <div className={styles.sliderRow}>
                <div className={styles.sliderMeta}>
                  <span>Масштаб фото</span>
                  <output>{Math.round(state.imageZoom * 100)}%</output>
                </div>
                <input
                  type="range"
                  className={styles.sliderInput}
                  min="100"
                  max="240"
                  value={Math.round(state.imageZoom * 100)}
                  onChange={(e) => onUpdateState({ imageZoom: Number(e.target.value) / 100 })}
                />
              </div>

              <div className={styles.sliderRow}>
                <div className={styles.sliderMeta}>
                  <span>Затемнение</span>
                  <output>{state.imageDim}%</output>
                </div>
                <input
                  type="range"
                  className={styles.sliderInput}
                  min="0"
                  max="65"
                  value={state.imageDim}
                  onChange={(e) => onUpdateState({ imageDim: Number(e.target.value) })}
                />
              </div>

              <div className={styles.sliderRow}>
                <div className={styles.sliderMeta}>
                  <span>Виньетка</span>
                  <output>{state.imageVignette}%</output>
                </div>
                <input
                  type="range"
                  className={styles.sliderInput}
                  min="0"
                  max="80"
                  value={state.imageVignette}
                  onChange={(e) => onUpdateState({ imageVignette: Number(e.target.value) })}
                />
              </div>

              <div className={styles.sliderRow}>
                <div className={styles.sliderMeta}>
                  <span>Размытие</span>
                  <output>{state.imageBlur} px</output>
                </div>
                <input
                  type="range"
                  className={styles.sliderInput}
                  min="0"
                  max="18"
                  value={state.imageBlur}
                  onChange={(e) => onUpdateState({ imageBlur: Number(e.target.value) })}
                />
              </div>

              <div className={styles.sliderRow}>
                <div className={styles.sliderMeta}>
                  <span>Яркость</span>
                  <output>{state.imageBrightness}%</output>
                </div>
                <input
                  type="range"
                  className={styles.sliderInput}
                  min="45"
                  max="140"
                  value={state.imageBrightness}
                  onChange={(e) => onUpdateState({ imageBrightness: Number(e.target.value) })}
                />
              </div>

              <div className={styles.sliderRow}>
                <div className={styles.sliderMeta}>
                  <span>Зерно плёнки</span>
                  <output>{state.filmGrain}%</output>
                </div>
                <input
                  type="range"
                  className={styles.sliderInput}
                  min="0"
                  max="40"
                  value={state.filmGrain}
                  onChange={(e) => onUpdateState({ filmGrain: Number(e.target.value) })}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
