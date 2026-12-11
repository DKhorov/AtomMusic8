"use client";
import styles from './LyricCardStudio.module.css';

export default function ExportSettings({ state, onUpdateState }) {
  return (
    <div className={styles.styleSection}>
      <div className={styles.sectionHead}>
        <h3>Экспорт</h3>
      </div>
      <div className={styles.splitControls}>
        <div className={styles.controlGroup}>
          <span className={styles.fieldLabel}>Формат</span>
          <div className={styles.segmented}>
            {['png', 'jpeg'].map((ext) => (
              <button
                key={ext}
                type="button"
                className={state.exportFormat === ext ? styles.segmentedActive : ''}
                onClick={() => onUpdateState({ exportFormat: ext })}
              >
                {ext === 'jpeg' ? 'JPG' : 'PNG'}
              </button>
            ))}
          </div>
        </div>
        <div className={styles.controlGroup}>
          <span className={styles.fieldLabel}>Качество</span>
          <div className={styles.segmented}>
            {[
              { val: 1, label: 'HD 1x' },
              { val: 2, label: 'Ultra 2x' },
            ].map((q) => (
              <button
                key={q.val}
                type="button"
                className={state.exportScale === q.val ? styles.segmentedActive : ''}
                onClick={() => onUpdateState({ exportScale: q.val })}
              >
                {q.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
