"use client";
import BackgroundSettings from './BackgroundSettings';
import TypographySettings from './TypographySettings';
import ExportSettings from './ExportSettings';
import ResetSettings from './ResetSettings';
import styles from './LyricCardStudio.module.css';

export default function StyleSettingsTab({
  state,
  resolvedBotColor,
  customSongsCount,
  photoInputId,
  onUpdateState,
  onResetCardStyle,
  onClearCard,
  onClearSavedTexts,
  onClearCustomPhoto,
  onClearAll,
}) {
  return (
    <section className={styles.tabPanel}>
      <div className={styles.panelScroll}>
        <BackgroundSettings
          state={state}
          photoInputId={photoInputId}
          onUpdateState={onUpdateState}
        />
        <TypographySettings
          state={state}
          resolvedBotColor={resolvedBotColor}
          onUpdateState={onUpdateState}
        />
        <ExportSettings
          state={state}
          onUpdateState={onUpdateState}
        />
        <ResetSettings
          hasCustomPhoto={Boolean(state.customImageDataUrl)}
          customSongsCount={customSongsCount}
          onResetCardStyle={onResetCardStyle}
          onClearCard={onClearCard}
          onClearSavedTexts={onClearSavedTexts}
          onClearCustomPhoto={onClearCustomPhoto}
          onClearAll={onClearAll}
        />
      </div>
    </section>
  );
}
