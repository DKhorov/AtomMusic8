"use client";
import styles from './LyricCardStudio.module.css';

export default function ResetSettings({
  hasCustomPhoto,
  customSongsCount,
  onResetCardStyle,
  onClearCard,
  onClearSavedTexts,
  onClearCustomPhoto,
  onClearAll,
}) {
  return (
    <div className={styles.styleSection}>
      <div className={styles.sectionHead}>
        <h3>Сброс и очистка</h3>
      </div>

      <div className={styles.resetGrid}>
        <button type="button" className={styles.resetBtn} onClick={onResetCardStyle}>
          Сбросить карточку
        </button>

        <button type="button" className={styles.resetBtn} onClick={onClearCard}>
          Очистить карточку
        </button>

        <button
          type="button"
          className={styles.resetBtn}
          onClick={onClearSavedTexts}
          disabled={customSongsCount === 0}
        >
          Очистить сохранённые тексты{customSongsCount > 0 ? ` (${customSongsCount})` : ''}
        </button>

        <button
          type="button"
          className={styles.resetBtn}
          onClick={onClearCustomPhoto}
          disabled={!hasCustomPhoto}
        >
          Очистить загруженное фото
        </button>
      </div>

      <button
        type="button"
        className={`${styles.resetBtn} ${styles.resetBtnDanger}`}
        onClick={onClearAll}
      >
        Очистить всё
      </button>
    </div>
  );
}
