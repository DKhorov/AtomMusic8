"use client";
import styles from './LyricCardStudio.module.css';

export default function StudioTopBar({
  sourceMode,
  isExporting,
  onBack,
  onSwitchSource,
  onOpenTutorial,
  onDownload,
}) {
  return (
    <header className={styles.topbar}>
      <div className={styles.topbarLeft}>
        <button
          type="button"
          className={styles.backBtn}
          onClick={onBack}
          title="На главную AtomGlide Music"
          aria-label="На главную"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>

        <div className={styles.brandLockup}>
          <img src="/7.png" alt="AtomGlide Music" className={styles.brandLogoImg} />
          <div className={styles.brandTextWrap}>
            <span className={styles.brandTitle}>AtomGlide</span>
            <span className={styles.brandSubTitle}>Lyrics Studio</span>
          </div>
        </div>
      </div>

      <div className={styles.sourceSwitch} role="group" aria-label="Источник текста">
        <button
          type="button"
          className={`${styles.sourceBtn} ${sourceMode === 'atomglide' ? styles.sourceBtnActive : ''}`}
          onClick={() => onSwitchSource('atomglide')}
        >
          <img
            src="/7.png"
            alt=""
            className={`${styles.btnLogoIcon} ${sourceMode === 'atomglide' ? styles.btnLogoIconInvert : ''}`}
          />
          <span>Треки AtomGlide</span>
        </button>
        <button
          type="button"
          className={`${styles.sourceBtn} ${sourceMode === 'custom' ? styles.sourceBtnActive : ''}`}
          onClick={() => onSwitchSource('custom')}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
          </svg>
          <span>Свой текст</span>
        </button>
      </div>

      <div className={styles.topbarActions}>
        <button
          type="button"
          className={`${styles.actionBtn} ${styles.actionSecondary} ${styles.topbarIconBtn}`}
          onClick={onOpenTutorial}
          title="Режим обучения — как получать тексты из @atomusic_bot"
          aria-label="Как? Что?"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
          </svg>
          <span className={styles.helpLabel}>Как? Что?</span>
        </button>

        <button
          type="button"
          className={`${styles.actionBtn} ${styles.actionPrimary} ${styles.topbarIconBtn}`}
          onClick={onDownload}
          disabled={isExporting}
          title="Скачать карточку"
          aria-label="Скачать карточку"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          <span className={styles.downloadLabel}>Скачать карточку</span>
        </button>
      </div>
    </header>
  );
}
