"use client";
import { DEFAULT_COVER } from '../../lib/trackFormat';
import LyricCardRoller from './LyricCardRoller';
import styles from './LyricCardStudio.module.css';

export default function LyricSelectTab({
  visible,
  rollerRef,
  state,
  currentTrack,
  placeholderDefaults,
  isTemplateOrEmpty,
  scrollGoal,
  onUpdateState,
  onSelectionChange,
  onScrollTopChange,
  onScrollLockChange,
  onInsertTextClick,
  onPickAtomTrackClick,
  onSelectCurrentTrack,
  onGoToSource,
}) {
  const titleInputValue =
    placeholderDefaults && state.title === placeholderDefaults.title ? '' : state.title;
  const artistInputValue =
    placeholderDefaults && state.artist === placeholderDefaults.artist ? '' : state.artist;

  return (
    <section
      className={styles.tabPanel}
      style={{ display: visible ? 'flex' : 'none' }}
    >
      <div className={styles.inlineMetaStrip}>
        <label className={styles.metaChip}>
          <span className={styles.metaChipLabel}>Название трека</span>
          <input
            type="text"
            value={titleInputValue}
            onChange={(e) => onUpdateState({ title: e.target.value })}
            placeholder="Название трека..."
          />
        </label>
        <label className={styles.metaChip}>
          <span className={styles.metaChipLabel}>Исполнитель</span>
          <input
            type="text"
            value={artistInputValue}
            onChange={(e) => onUpdateState({ artist: e.target.value })}
            placeholder="Исполнитель..."
          />
        </label>
      </div>

      {!isTemplateOrEmpty && (
        <div className={styles.rollerToolbar}>
          <span className={styles.toolbarHintText}>↕ Тяните полоски рамки</span>

          <div className={styles.rollerToolbarRight}>
            <button
              type="button"
              className={`${styles.iconPill} ${state.cleanPunctuation ? styles.iconPillActive : ''}`}
              onClick={() => onUpdateState((s) => ({ ...s, cleanPunctuation: !s.cleanPunctuation }))}
              title="Убрать знаки препинания и дефисы на карточке"
            >
              Без знаков
            </button>

            <button
              type="button"
              className={`${styles.iconBtn} ${state.viewfinderLight ? styles.iconBtnActive : ''}`}
              onClick={() => onUpdateState((s) => ({ ...s, viewfinderLight: !s.viewfinderLight }))}
              title="Светлый / тёмный лист выбора"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
              </svg>
            </button>

            <button
              type="button"
              className={styles.iconBtn}
              onClick={() => rollerRef.current?.stepBy(-1)}
              title="На строку выше (↑)"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3">
                <polyline points="18 15 12 9 6 15" />
              </svg>
            </button>
            <button
              type="button"
              className={styles.iconBtn}
              onClick={() => rollerRef.current?.stepBy(1)}
              title="На строку ниже (↓)"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3">
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {isTemplateOrEmpty && (
        <div className={styles.emptyRollerCta}>
          <div className={styles.emptyRollerIcon}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
            </svg>
          </div>
          <h4>Добавьте текст песни</h4>
          <p>Вставьте текст из @atomusic_bot или выберите готовый трек из AtomGlide</p>
          <button
            type="button"
            className={`${styles.actionBtn} ${styles.actionPrimary} ${styles.ctaPulseBtn}`}
            onClick={onInsertTextClick}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
            </svg>
            <span>Вставить текст</span>
          </button>
          <button
            type="button"
            className={`${styles.actionBtn} ${styles.actionSecondary}`}
            onClick={onPickAtomTrackClick}
          >
            <img src="/7.png" alt="" className={styles.btnLogoIcon} />
            <span>Выбрать трек AtomGlide</span>
          </button>
        </div>
      )}

      <div
        className={styles.rollerHost}
        style={{ display: isTemplateOrEmpty ? 'none' : 'flex' }}
      >
        <LyricCardRoller
          ref={rollerRef}
          lyrics={state.lyrics}
          frameLines={state.frameLines}
          lightMode={state.viewfinderLight}
          initialScrollLine={scrollGoal.line}
          initialScrollTop={scrollGoal.top}
          scrollTriggerKey={scrollGoal.key}
          onSelectionChange={onSelectionChange}
          onFrameLinesChange={(count) => onUpdateState({ frameLines: count })}
          onScrollTopChange={onScrollTopChange}
          onScrollLockChange={onScrollLockChange}
        />
      </div>

      {!isTemplateOrEmpty && (
        <div className={styles.rollerHint}>
          <span>Листайте или тяните текст под рамку</span>
          <button type="button" className={styles.linkBtn} onClick={onGoToSource}>
            Сменить трек / текст →
          </button>
        </div>
      )}

      {currentTrack && (
        <button
          type="button"
          className={styles.nowPlayingBanner}
          onClick={onSelectCurrentTrack}
        >
          <img
            src={currentTrack.cover || DEFAULT_COVER}
            alt=""
            className={styles.trackCoverThumb}
          />
          <div className={styles.trackMeta}>
            <span className={styles.trackArtist}>Выбрать трек, который играет</span>
            <span className={styles.trackName}>
              {currentTrack.title} — {currentTrack.author}
            </span>
          </div>
          <span className={styles.lyricsTag}>Выбрать</span>
        </button>
      )}
    </section>
  );
}
