"use client";
import { useState, useEffect } from 'react';
import styles from './LyricCardStudio.module.css';

function openBotTelegram() {
  if (typeof window === 'undefined') return;
  const url = 'https://t.me/atomusic_bot';
  const tg = window.Telegram?.WebApp;
  if (tg?.openTelegramLink) {
    tg.openTelegramLink(url);
    return;
  }
  window.open(url, '_blank', 'noopener,noreferrer');
}

const STEPS = [
  {
    id: 'bot-open',
    badge: 'Шаг 1 из 4 • Telegram-бот',
    title: 'Откройте @atomusic_bot и нажмите «Получить текст»',
    description:
      'В Telegram-боте @atomusic_bot нажмите кнопку «📝 Получить текст» на нижней панели или отправьте команду /lyrics. Затем напишите название трека или артиста.',
    note: 'Важно: бот ищет тексты по основному каталогу — на пользовательские треки AtomGlide (⚡) текст в боте не выдаётся.',
    renderVisual: () => (
      <div className={styles.tutPhoneFrame}>
        <div className={styles.tutPhoneLabel}>Пример чата в Telegram</div>
        <div className={styles.tutTgTopBar}>
          <span className={styles.tutTgBack}>‹ Назад</span>
          <div className={styles.tutTgCenterTitle}>
            <strong>Атом Музыка</strong>
            <span>бот • @atomusic_bot</span>
          </div>
          <img src="/7.png" alt="@atomusic_bot" className={styles.tutTgAvatar} />
        </div>

        <div className={styles.tutTgChatArea}>
          <div className={styles.tutTgDatePill}>Сегодня</div>
          <div className={styles.tutBubbleOut}>
            <span>/lyrics</span>
            <time>23:40 ✓✓</time>
          </div>
          <div className={styles.tutBubbleIn}>
            <span>📝 Напиши название песни или исполнителя, чтобы найти текст.</span>
            <time>23:40</time>
          </div>
          <div className={styles.tutBubbleOut}>
            <span>Песняры Вологда</span>
            <time>23:41 ✓✓</time>
          </div>
        </div>

        <div className={styles.tutTgInputBar}>
          <span className={styles.tutTgInputPlaceholder}>Сообщение...</span>
          <span className={styles.tutTgInputSend}>↑</span>
        </div>

        <div className={styles.tutTgKeyboard}>
          <div className={`${styles.tutTgKey} ${styles.tutTgKeyHighlight}`}>
            📝 Получить текст
            <span className={styles.tutTapBadge}>Жмите сюда</span>
          </div>
          <div className={styles.tutTgKey}>🎵 Найти трек</div>
        </div>
      </div>
    ),
    extraAction: {
      label: 'Открыть @atomusic_bot ↗',
      onClick: openBotTelegram,
    },
  },
  {
    id: 'bot-format',
    badge: 'Шаг 2 из 4 • Копирование текста',
    title: 'Выберите трек и нажмите «Выслать в чат»',
    description:
      'Бот покажет список найденных треков. Выберите нужную песню, а на вопрос «Как отправить текст песни?» нажмите «💬 Выслать в чат (прям сюда)». Скопируйте текст сообщения и вставьте в «Свой текст».',
    note: 'Вы можете сохранить песню в «Мои песни» прямо в редакторе — она останется в памяти браузера.',
    renderVisual: () => (
      <div className={styles.tutPhoneFrame}>
        <div className={styles.tutTgTopBar}>
          <span className={styles.tutTgBack}>‹ Назад</span>
          <div className={styles.tutTgCenterTitle}>
            <strong>Атом Музыка</strong>
            <span>бот • @atomusic_bot</span>
          </div>
          <img src="/7.png" alt="@atomusic_bot" className={styles.tutTgAvatar} />
        </div>

        <div className={styles.tutTgChatArea}>
          <div className={styles.tutBubbleIn}>
            <span>
              <strong>📝 ВИА Песняры — Вологда</strong>
              <br />
              Как отправить текст песни?
            </span>
            <time>23:41</time>
          </div>
          <div className={styles.tutInlineBtns}>
            <div className={`${styles.tutInlineBtn} ${styles.tutInlineBtnHighlight}`}>
              💬 Выслать в чат (прям сюда)
              <span className={styles.tutTapBadge}>Нажать</span>
            </div>
            <div className={styles.tutInlineRow}>
              <div className={styles.tutInlineBtn}>📄 Файл .txt</div>
              <div className={styles.tutInlineBtn}>⏱ Файл .lrc</div>
            </div>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 'roller-frame',
    badge: 'Шаг 3 из 4 • Выбор строк',
    title: 'Листайте текст под рамку и тяните полоски',
    description:
      'Просто прокручивайте текст песни — всё, что попадает в центральную рамку, сразу появляется на карточке. Чтобы захватить больше или меньше строк, потяните верхнюю или нижнюю полоску рамки.',
    note: 'Также можно выбрать готовый трек прямо из вкладки «Треки AtomGlide» — текст и обложка подставятся сами.',
    renderVisual: () => (
      <div className={styles.tutRollerMock}>
        <div className={styles.tutRollerDim}>Знаю, знаю точно, где мой адресат,</div>
        <div className={styles.tutRollerBox}>
          <span className={`${styles.tutDragBar} ${styles.tutDragBarTop}`} />
          <div className={styles.tutRollerActive}>Где же моя темноглазая где?</div>
          <div className={styles.tutRollerActive}>В Вологде-где-где-где,</div>
          <div className={styles.tutRollerActive}>В доме, где резной палисад.</div>
          <span className={`${styles.tutDragBar} ${styles.tutDragBarBottom}`} />
          <span className={styles.tutDragCallout}>↕ Тяните полоски</span>
        </div>
        <div className={styles.tutRollerDim}>Шлю я, шлю я ей за пакетом пакет.</div>
      </div>
    ),
  },
  {
    id: 'style-export',
    badge: 'Шаг 4 из 4 • Фоны и авто-контраст',
    title: 'Меняйте фон — ник бота подстроится сам',
    description:
      'Выберите любой из 15 фонов, обложку трека или загрузите своё фото. Если фон сверху светлый — ник @atomusic_bot автоматически станет тёмным, если тёмный — белым. Последняя карточка сохраняется сама.',
    note: 'Готовую карточку можно скачать в PNG/JPG (HD или Ultra 2x) или скопировать сразу в буфер обмена.',
    renderVisual: () => (
      <div className={styles.tutCardsCompare}>
        <div className={styles.tutMiniCardLight}>
          <span className={styles.tutMiniBotDark}>@atomusic_bot</span>
          <div className={styles.tutMiniStrips}>
            <span className={styles.tutMiniStripDark}>В Вологде где</span>
            <span className={styles.tutMiniStripDark}>где резной палисад</span>
          </div>
          <div className={styles.tutMiniFooter}>
            <div>
              <strong>Вологда</strong>
              <small>ВИА Песняры</small>
            </div>
            <img src="/7.png" alt="" />
          </div>
        </div>

        <div className={styles.tutMiniCardDark}>
          <span className={styles.tutMiniBotLight}>@atomusic_bot</span>
          <div className={styles.tutMiniStrips}>
            <span className={styles.tutMiniStripWhite}>В Вологде где</span>
            <span className={styles.tutMiniStripWhite}>где резной палисад</span>
          </div>
          <div className={styles.tutMiniFooter}>
            <div>
              <strong>Вологда</strong>
              <small>ВИА Песняры</small>
            </div>
            <img src="/7.png" alt="" />
          </div>
        </div>
      </div>
    ),
  },
];

export default function CardTutorialModal({ open, onClose }) {
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const step = STEPS[stepIndex];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === STEPS.length - 1;

  const handleClose = () => {
    setStepIndex(0);
    onClose();
  };

  return (
    <div
      className={styles.tutBackdrop}
      role="dialog"
      aria-modal="true"
      aria-label="Обучение по созданию карточек"
      onClick={handleClose}
    >
      <div className={styles.tutModal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.tutTopRow}>
          <span className={styles.tutBadge}>{step.badge}</span>
          <button
            type="button"
            className={styles.tutCloseBtn}
            onClick={handleClose}
            aria-label="Закрыть обучение"
          >
            ✕
          </button>
        </div>

        <div className={styles.tutVisualStage}>{step.renderVisual()}</div>

        <div className={styles.tutContent}>
          <h3>{step.title}</h3>
          <p>{step.description}</p>
          {step.note && <div className={styles.tutNote}>{step.note}</div>}
          {step.extraAction && (
            <button
              type="button"
              className={styles.tutBotLinkBtn}
              onClick={step.extraAction.onClick}
            >
              {step.extraAction.label}
            </button>
          )}
        </div>

        <div className={styles.tutFooter}>
          <div className={styles.tutDots}>
            {STEPS.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                aria-label={`Шаг ${idx + 1}`}
                className={`${styles.tutDot} ${idx === stepIndex ? styles.tutDotActive : ''}`}
                onClick={() => setStepIndex(idx)}
              />
            ))}
          </div>

          <div className={styles.tutNavBtns}>
            {!isFirst && (
              <button
                type="button"
                className={`${styles.actionBtn} ${styles.actionSecondary}`}
                onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
              >
                Назад
              </button>
            )}
            <button
              type="button"
              className={`${styles.actionBtn} ${styles.actionPrimary}`}
              onClick={() => {
                if (isLast) {
                  handleClose();
                } else {
                  setStepIndex((i) => Math.min(STEPS.length - 1, i + 1));
                }
              }}
            >
              {isLast ? 'Начать работу' : 'Продолжить →'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
