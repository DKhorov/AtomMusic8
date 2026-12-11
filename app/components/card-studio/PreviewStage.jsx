"use client";
import { ASPECT_FORMATS, CARD_THEMES } from '../../lib/lyricCardEngine';
import styles from './LyricCardStudio.module.css';

export default function PreviewStage({
  canvasRef,
  state,
  photoInputId,
  isCardLoading,
  isPanning,
  isDraggingFile,
  outW,
  outH,
  onUpdateState,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onDoubleClick,
  onDragOver,
  onDragLeave,
  onDrop,
  onOpenBackgrounds,
}) {
  return (
    <section className={styles.stage}>
      <div className={styles.stageTopBar}>
        <div className={styles.formatSwitcher}>
          {ASPECT_FORMATS.map((fmt) => (
            <button
              key={fmt.id}
              type="button"
              className={`${styles.formatBtn} ${state.format === fmt.id ? styles.formatBtnActive : ''}`}
              onClick={() => onUpdateState({ format: fmt.id })}
            >
              <strong>{fmt.label}</strong>
              <span>{fmt.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div className={styles.canvasStageArea}>
        <div
          className={`${styles.canvasFrame} ${isPanning ? styles.canvasFramePanning : ''} ${
            isDraggingFile ? styles.canvasFrameDragOver : ''
          }`}
          style={{ '--card-ratio': String(outW / Math.max(1, outH)) }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onDoubleClick={onDoubleClick}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
        >
          <canvas ref={canvasRef} aria-label="Предпросмотр карточки AtomGlide Music" />
          {isCardLoading && (
            <div className={styles.cardLoaderOverlay} aria-live="polite">
              <div className={styles.cardSpinner} />
              <span>Загрузка карточки...</span>
            </div>
          )}
          <div className={styles.canvasPanHint}>Перетащите фото для кадрирования</div>
          <div className={styles.canvasDropOverlay}>
            <span>Отпустите фото для фона карточки</span>
          </div>
        </div>
      </div>

      <div className={styles.stageBottomBar}>
        <button type="button" className={styles.stagePillBtn} onClick={onOpenBackgrounds}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="12 2 2 7 12 12 22 7 12 2" />
            <polyline points="2 17 12 22 22 17" />
            <polyline points="2 12 12 17 22 12" />
          </svg>
          <span>Фоны</span>
        </button>

        <label htmlFor={photoInputId} className={styles.stagePillBtn}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <polyline points="21 15 16 10 5 21" />
          </svg>
          <span>Своё фото</span>
        </label>

        <div className={styles.quickThemeDots} aria-label="Стиль плашек">
          {CARD_THEMES.map((t) => (
            <button
              key={t.id}
              type="button"
              title={t.name}
              className={`${styles.quickDot} ${state.theme === t.id ? styles.quickDotActive : ''}`}
              style={{ background: t.swatch, '--swatch-accent': t.swatchAccent }}
              onClick={() => onUpdateState({ theme: t.id })}
            />
          ))}
        </div>

        <div className={styles.stageMetaReadout}>
          {outW} × {outH}
        </div>
      </div>
    </section>
  );
}
