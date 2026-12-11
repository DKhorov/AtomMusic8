"use client";
import { useEffect, useRef } from 'react';
import { DEFAULT_COVER } from '../../lib/trackFormat';
import { CARD_BACKGROUNDS } from '../../lib/lyricCardEngine';
import styles from './LyricCardStudio.module.css';

export default function SourcePickerTab({
  state,
  placeholderDefaults,
  highlightInputs,
  catalogTracks,
  filteredCatalog,
  currentTrack,
  trackSearch,
  onlyWithLyrics,
  loadingTracks,
  missingLyricsNotice,
  customSongs,
  onTrackSearchChange,
  onOnlyWithLyricsChange,
  onUpdateState,
  onSelectTrack,
  onSelectCurrentTrack,
  onPasteLyrics,
  onLyricsEdit,
  onLoadCustomSong,
  onDeleteCustomSong,
  onOpenBackgrounds,
  onOpenTutorial,
  onGoToSelect,
}) {
  const lyricsTextareaRef = useRef(null);

  useEffect(() => {
    if (highlightInputs && state.sourceMode === 'custom') {
      const id = requestAnimationFrame(() => {
        lyricsTextareaRef.current?.focus();
      });
      return () => cancelAnimationFrame(id);
    }
    return undefined;
  }, [highlightInputs, state.sourceMode]);

  const customTitleValue =
    placeholderDefaults && state.title === placeholderDefaults.title ? '' : state.title;
  const customArtistValue =
    placeholderDefaults && state.artist === placeholderDefaults.artist ? '' : state.artist;
  const customLyricsValue =
    placeholderDefaults && state.lyrics === placeholderDefaults.lyrics ? '' : state.lyrics;

  const activeBgSpec = CARD_BACKGROUNDS.find((b) => b.id === state.backgroundId) || CARD_BACKGROUNDS[0];
  const isDefaultObsidian = !state.customImageDataUrl && state.backgroundId === 'grad-obsidian';
  const bgPreviewStyle = state.customImageDataUrl
    ? { backgroundImage: `url("${state.customImageDataUrl}")` }
    : state.backgroundId === 'track-cover' && state.trackCoverUrl
    ? { backgroundImage: `url("${state.trackCoverUrl}")` }
    : activeBgSpec.type === 'image'
    ? { backgroundImage: `url("${activeBgSpec.thumb || activeBgSpec.src}")` }
    : { backgroundImage: activeBgSpec.css };

  const bgMainTitle = isDefaultObsidian
    ? 'Нажмите, чтобы добавить фон'
    : state.customImageDataUrl
    ? 'Своё фото'
    : state.backgroundId === 'track-cover' && state.trackCoverUrl
    ? 'Обложка трека'
    : activeBgSpec.name;

  const bgSubText = isDefaultObsidian
    ? 'Перейти в раздел «Фон и стиль»'
    : 'Нажмите, чтобы изменить фон';

  return (
    <section className={styles.tabPanel}>
      <div className={styles.sourceModeCards}>
        <button
          type="button"
          className={`${styles.sourceModeCard} ${state.sourceMode === 'atomglide' ? styles.sourceModeCardActive : ''}`}
          onClick={() => onUpdateState({ sourceMode: 'atomglide' })}
        >
          <div className={styles.sourceModeHead}>
            <img
              src="/7.png"
              alt=""
              className={`${styles.btnLogoIcon} ${state.sourceMode === 'atomglide' ? styles.btnLogoIconInvert : ''}`}
            />
            <strong>Треки AtomGlide</strong>
          </div>
          <span>{catalogTracks.filter((t) => t.hasLyrics).length} треков с текстом</span>
        </button>

        <button
          type="button"
          className={`${styles.sourceModeCard} ${state.sourceMode === 'custom' ? styles.sourceModeCardActive : ''}`}
          onClick={() => onUpdateState({ sourceMode: 'custom' })}
        >
          <div className={styles.sourceModeHead}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
            </svg>
            <strong>Свой текст</strong>
          </div>
          <span>
            {customSongs.length > 0 ? `Моих песен: ${customSongs.length}` : 'Вставить любой текст'}
          </span>
        </button>
      </div>

      {state.sourceMode === 'atomglide' ? (
        <>
          <div className={styles.searchRow}>
            <input
              type="text"
              className={styles.searchInput}
              value={trackSearch}
              onChange={(e) => onTrackSearchChange(e.target.value)}
              placeholder="Поиск среди треков AtomGlide..."
            />
          </div>

          <div className={styles.filterRow}>
            <div className={styles.filterPills}>
              <button
                type="button"
                className={`${styles.filterPill} ${onlyWithLyrics ? styles.filterPillActive : ''}`}
                onClick={() => onOnlyWithLyricsChange(true)}
              >
                С текстом
              </button>
              <button
                type="button"
                className={`${styles.filterPill} ${!onlyWithLyrics ? styles.filterPillActive : ''}`}
                onClick={() => onOnlyWithLyricsChange(false)}
              >
                Все треки ({catalogTracks.length})
              </button>
            </div>
            {loadingTracks && <span className={styles.toolbarLabel}>Загрузка...</span>}
          </div>

          {missingLyricsNotice && (
            <div className={styles.styleSection}>
              <div className={styles.fieldHeader}>
                <span className={styles.fieldLabel}>
                  У «{state.title}» нет субтитров — вставьте текст:
                </span>
                <button type="button" className={styles.miniBtn} onClick={onPasteLyrics}>
                  Вставить
                </button>
              </div>
              <textarea
                className={styles.lyricsTextarea}
                style={{ minHeight: 110 }}
                value={state.lyrics}
                onChange={(e) => onLyricsEdit(e.target.value, false)}
                placeholder="Вставьте сюда слова песни..."
              />
              {state.lyrics.trim() && (
                <button
                  type="button"
                  className={`${styles.actionBtn} ${styles.actionPrimary} ${styles.continuePillBtn}`}
                  onClick={onGoToSelect}
                >
                  Продолжить →
                </button>
              )}
            </div>
          )}

          <div className={styles.trackList}>
            {filteredCatalog.length === 0 ? (
              <div className={styles.rollerEmptyState} style={{ position: 'static', padding: '24px 12px' }}>
                Ничего не найдено — попробуйте другой запрос или выберите «Свой текст»
              </div>
            ) : (
              filteredCatalog.map((item) => {
                const isActive = String(state.selectedTrackId) === String(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`${styles.trackRow} ${isActive ? styles.trackRowActive : ''}`}
                    onClick={() => onSelectTrack(item)}
                  >
                    <img
                      src={item.cover || DEFAULT_COVER}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className={styles.trackCoverThumb}
                      onError={(e) => {
                        e.currentTarget.src = DEFAULT_COVER;
                      }}
                    />
                    <div className={styles.trackMeta}>
                      <span className={styles.trackName}>{item.title}</span>
                      <span className={styles.trackArtist}>{item.author}</span>
                    </div>
                    {item.hasLyrics ? (
                      <span className={styles.lyricsTag}>Текст</span>
                    ) : (
                      <span className={styles.noLyricsTag}>Без текста</span>
                    )}
                  </button>
                );
              })
            )}
          </div>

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

          <div className={styles.mobileStickyContinue}>
            <button
              type="button"
              className={`${styles.actionBtn} ${styles.actionPrimary} ${styles.continuePillBtn}`}
              onClick={onGoToSelect}
            >
              <span>Продолжить →</span>
            </button>
          </div>
        </>
      ) : (
        <div className={styles.panelScroll}>
          <div className={styles.botQuickTip}>
            <span>Не знаете где взять текст?</span>
            <button type="button" className={styles.linkBtn} onClick={onOpenTutorial}>
              Как взять из @atomusic_bot →
            </button>
          </div>

          <div className={styles.controlGroup}>
            <label className={styles.fieldLabel} htmlFor="customTitleInput">
              Название трека
            </label>
            <input
              id="customTitleInput"
              type="text"
              className={`${styles.textInput} ${highlightInputs && !customTitleValue ? styles.inputHighlight : ''}`}
              value={customTitleValue}
              onChange={(e) =>
                onUpdateState((prev) => ({
                  ...prev,
                  title: e.target.value,
                  selectedTrackId:
                    typeof prev.selectedTrackId === 'string' && prev.selectedTrackId.startsWith('custom-')
                      ? prev.selectedTrackId
                      : null,
                }))
              }
              placeholder="Введите название трека..."
            />
          </div>

          <div className={styles.controlGroup}>
            <label className={styles.fieldLabel} htmlFor="customArtistInput">
              Исполнитель
            </label>
            <input
              id="customArtistInput"
              type="text"
              className={`${styles.textInput} ${highlightInputs && !customArtistValue ? styles.inputHighlight : ''}`}
              value={customArtistValue}
              onChange={(e) =>
                onUpdateState((prev) => ({
                  ...prev,
                  artist: e.target.value,
                  selectedTrackId:
                    typeof prev.selectedTrackId === 'string' && prev.selectedTrackId.startsWith('custom-')
                      ? prev.selectedTrackId
                      : null,
                }))
              }
              placeholder="Введите имя исполнителя..."
            />
          </div>

          <div className={styles.controlGroup}>
            <div className={styles.fieldHeader}>
              <label className={styles.fieldLabel} htmlFor="customLyricsArea">
                Поле для вставки текста
              </label>
              <div className={styles.fieldActions}>
                <button type="button" className={styles.miniBtn} onClick={onPasteLyrics}>
                  Вставить
                </button>
                <button
                  type="button"
                  className={styles.miniBtn}
                  onClick={() => onUpdateState({ lyrics: '', selectedLines: [] })}
                >
                  Очистить
                </button>
              </div>
            </div>
            <textarea
              ref={lyricsTextareaRef}
              id="customLyricsArea"
              className={`${styles.lyricsTextarea} ${highlightInputs && !customLyricsValue ? styles.inputHighlight : ''}`}
              value={customLyricsValue}
              onChange={(e) => onLyricsEdit(e.target.value, true)}
              placeholder="Вставьте сюда текст любой песни — потом просто листайте его под рамкой выбора..."
              spellCheck={false}
            />
          </div>

          <div className={styles.controlGroup}>
            <span className={styles.fieldLabel}>Фон карточки</span>
            <button
              type="button"
              className={styles.bgQuickFieldBtn}
              onClick={onOpenBackgrounds}
            >
              <div className={styles.bgQuickPreview} style={bgPreviewStyle} />
              <div className={styles.bgQuickInfo}>
                <strong>{bgMainTitle}</strong>
                <span>{bgSubText}</span>
              </div>
              <span className={styles.bgQuickArrow}>→</span>
            </button>
          </div>

          <div className={styles.customActionsRow}>
            <button
              type="button"
              className={`${styles.actionBtn} ${styles.actionPrimary} ${styles.continuePillBtn}`}
              onClick={onGoToSelect}
            >
              Продолжить →
            </button>
          </div>

          {customSongs.length > 0 && (
            <div className={styles.styleSection}>
              <div className={styles.sectionHead}>
                <h3>Мои сохранённые песни ({customSongs.length})</h3>
              </div>
              <div className={styles.savedSongsList}>
                {customSongs.map((song) => {
                  const active = state.selectedTrackId === song.id;
                  return (
                    <div
                      key={song.id}
                      role="button"
                      tabIndex={0}
                      className={`${styles.trackRow} ${active ? styles.trackRowActive : ''}`}
                      onClick={() => onLoadCustomSong(song)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onLoadCustomSong(song);
                        }
                      }}
                    >
                      <div className={styles.savedSongIcon}>♪</div>
                      <div className={styles.trackMeta}>
                        <span className={styles.trackName}>{song.title}</span>
                        <span className={styles.trackArtist}>{song.artist}</span>
                      </div>
                      <button
                        type="button"
                        className={styles.deleteSongBtn}
                        title="Удалить песню"
                        aria-label="Удалить песню"
                        onClick={(e) => onDeleteCustomSong(e, song.id)}
                      >
                        ✕
                      </button>
                    </div>
                  );
                })}
              </div>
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
        </div>
      )}
    </section>
  );
}
