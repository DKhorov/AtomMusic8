"use client";
import { CARD_THEMES, LYRIC_FONTS } from '../../lib/lyricCardEngine';
import styles from './LyricCardStudio.module.css';

export default function TypographySettings({ state, resolvedBotColor, onUpdateState }) {
  return (
    <>
      <div className={styles.styleSection}>
        <div className={styles.sectionHead}>
          <h3>Цвет @atomusic_bot</h3>
          <span className={styles.botContrastBadge}>
            {state.botColorMode === 'auto'
              ? `Авто → ${resolvedBotColor === 'dark' ? 'Тёмный' : 'Светлый'}`
              : state.botColorMode === 'dark'
              ? 'Тёмный'
              : 'Светлый'}
          </span>
        </div>

        <div className={styles.segmented}>
          {[
            { id: 'auto', label: 'Авто-контраст' },
            { id: 'dark', label: 'Тёмный' },
            { id: 'light', label: 'Светлый' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              className={state.botColorMode === opt.id ? styles.segmentedActive : ''}
              onClick={() => onUpdateState({ botColorMode: opt.id })}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.styleSection}>
        <div className={styles.sectionHead}>
          <h3>Плашки и шрифт</h3>
        </div>

        <div className={styles.themeGrid}>
          {CARD_THEMES.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`${styles.themeCard} ${state.theme === t.id ? styles.themeCardActive : ''}`}
              onClick={() => onUpdateState({ theme: t.id })}
            >
              <span
                className={styles.themeSwatch}
                style={{ background: t.swatch, '--swatch-accent': t.swatchAccent }}
              />
              <span>{t.name}</span>
            </button>
          ))}
        </div>

        <div className={styles.controlGroup}>
          <span className={styles.fieldLabel}>Шрифт строк</span>
          <div className={styles.segmented}>
            {LYRIC_FONTS.map((f) => (
              <button
                key={f.id}
                type="button"
                className={state.font === f.id ? styles.segmentedActive : ''}
                onClick={() => onUpdateState({ font: f.id })}
              >
                {f.name}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.slidersStack}>
          <div className={styles.sliderRow}>
            <div className={styles.sliderMeta}>
              <span>Размер строк</span>
              <output>{state.fontSize} px</output>
            </div>
            <input
              type="range"
              className={styles.sliderInput}
              min="24"
              max="54"
              value={state.fontSize}
              onChange={(e) => onUpdateState({ fontSize: Number(e.target.value) })}
            />
          </div>

          <div className={styles.sliderRow}>
            <div className={styles.sliderMeta}>
              <span>Отступ строк</span>
              <output>{state.lineGap} px</output>
            </div>
            <input
              type="range"
              className={styles.sliderInput}
              min="4"
              max="28"
              value={state.lineGap}
              onChange={(e) => onUpdateState({ lineGap: Number(e.target.value) })}
            />
          </div>

          <div className={styles.sliderRow}>
            <div className={styles.sliderMeta}>
              <span>Скругление плашек</span>
              <output>{state.stripRadius} px</output>
            </div>
            <input
              type="range"
              className={styles.sliderInput}
              min="0"
              max="18"
              value={state.stripRadius}
              onChange={(e) => onUpdateState({ stripRadius: Number(e.target.value) })}
            />
          </div>
        </div>

        <div className={styles.splitControls}>
          <div className={styles.controlGroup}>
            <span className={styles.fieldLabel}>Выравнивание</span>
            <div className={styles.segmented}>
              <button
                type="button"
                className={state.textAlign === 'left' ? styles.segmentedActive : ''}
                onClick={() => onUpdateState({ textAlign: 'left' })}
              >
                Слева
              </button>
              <button
                type="button"
                className={state.textAlign === 'center' ? styles.segmentedActive : ''}
                onClick={() => onUpdateState({ textAlign: 'center' })}
              >
                Центр
              </button>
            </div>
          </div>

          <div className={styles.controlGroup}>
            <span className={styles.fieldLabel}>Позиция</span>
            <div className={styles.segmented}>
              {[
                { id: 'top', label: 'Верх' },
                { id: 'middle', label: 'Центр' },
                { id: 'bottom', label: 'Низ' },
              ].map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={state.textPosition === p.id ? styles.segmentedActive : ''}
                  onClick={() => onUpdateState({ textPosition: p.id })}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
