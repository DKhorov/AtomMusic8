"use client";

import { useEffect, useState } from 'react';

const SERVER_PING_URL = 'https://atomglide.of.by/api/music';

export default function LoadingScreen() {
    const [statusText, setStatusText] = useState(
        'Проверяем сервер, подготавливаем сайт и шрифты.'
    );
    const [isReady, setIsReady] = useState(false);
    const [isHidden, setIsHidden] = useState(false);

    useEffect(() => {
        let isCancelled = false;
        let readyTimeout;
        let hideTimeout;
        let removeLoadListener = () => {};

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const pageLoaded = new Promise((resolve) => {
            if (document.readyState === 'complete') {
                resolve();
                return;
            }
            const handleLoad = () => resolve();
            window.addEventListener('load', handleLoad, { once: true });
            // Не ждём бесконечно загрузку всех картинок на медленном мобильном интернете
            const capId = window.setTimeout(resolve, 1400);
            removeLoadListener = () => {
                window.clearTimeout(capId);
                window.removeEventListener('load', handleLoad);
            };
        });

        const fontsReady = Promise.race([
            document.fonts?.ready ?? Promise.resolve(),
            new Promise((resolve) => window.setTimeout(resolve, 1200)),
        ]);

        const serverChecked = new Promise((resolve) => {
            const controller = new AbortController();
            const timeoutId = window.setTimeout(() => {
                controller.abort();
                resolve('timeout');
            }, 1200);

            fetch(SERVER_PING_URL, {
                method: 'GET',
                signal: controller.signal,
                cache: 'no-store',
            })
                .then((res) => {
                    window.clearTimeout(timeoutId);
                    resolve(res.ok ? 'ok' : 'degraded');
                })
                .catch(() => {
                    window.clearTimeout(timeoutId);
                    resolve('offline');
                });
        });

        Promise.all([
            fontsReady,
            pageLoaded,
            serverChecked,
        ]).then(([, , serverState]) => {
            removeLoadListener();
            if (isCancelled) return;

            if (serverState === 'ok') {
                setStatusText('Сервер доступен, открываем медиатеку.');
            } else if (serverState === 'timeout' || serverState === 'offline') {
                setStatusText('Запускаем интерфейс медиатеки.');
            }

            readyTimeout = window.setTimeout(() => {
                if (isCancelled) return;
                setIsReady(true);
                document.body.style.overflow = previousOverflow;

                hideTimeout = window.setTimeout(() => {
                    if (!isCancelled) setIsHidden(true);
                }, 520);
            }, 150);
        });

        return () => {
            isCancelled = true;
            removeLoadListener();
            if (readyTimeout !== undefined) window.clearTimeout(readyTimeout);
            if (hideTimeout !== undefined) window.clearTimeout(hideTimeout);
            document.body.style.overflow = previousOverflow;
        };
    }, []);

    if (isHidden) return null;

    return (
        <>
            <style>{`
                .ag-loading-screen {
                    position: fixed;
                    inset: 0;
                    z-index: 2000;
                    display: grid;
                    place-items: center;
                    overflow: auto;
                    padding: 24px;
                    background: #050505;
                    color: #ffffff;
                    opacity: 1;
                    visibility: visible;
                    transition: opacity 0.5s ease, visibility 0.5s ease;
                }
                .ag-loading-screen.is-ready {
                    opacity: 0;
                    visibility: hidden;
                    pointer-events: none;
                }
                .ag-loading-content {
                    position: relative;
                    z-index: 1;
                    width: min(100%, 460px);
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    text-align: center;
                }
                .ag-loading-icon {
                    display: block;
                    margin-bottom: 22px;
                    color: #ffffff;
                }
                .ag-loading-kicker {
                    margin: 0 0 14px;
                    color: rgba(255, 255, 255, 0.62);
                    font-size: 0.9rem;
                    letter-spacing: 0.04em;
                }
                .ag-loading-title {
                    margin: 0;
                    font-family: var(--font-benzin), 'Benzin', sans-serif;
                    font-size: clamp(1.8rem, 7vw, 3.2rem);
                    line-height: 1.08;
                    letter-spacing: -0.06em;
                    font-weight: 700;
                }
                .ag-loading-copy {
                    margin: 14px 0 30px;
                    color: rgba(255, 255, 255, 0.58);
                    font-size: 1rem;
                    line-height: 1.6;
                }
                .ag-loading-progress {
                    width: min(100%, 280px);
                    height: 2px;
                    overflow: hidden;
                    margin-bottom: 30px;
                    border-radius: 999px;
                    background: rgba(255, 255, 255, 0.18);
                }
                .ag-loading-progress span {
                    display: block;
                    width: 34%;
                    height: 100%;
                    border-radius: inherit;
                    background: #ffffff;
                    animation: agLoaderProgress 1.6s ease-in-out infinite;
                }
                .ag-loading-bot-link {
                    display: inline-flex;
                    min-height: 44px;
                    align-items: center;
                    justify-content: center;
                    padding: 0 18px;
                    border: 1px solid rgba(255, 255, 255, 0.35);
                    border-radius: 999px;
                    color: #ffffff;
                    font-size: 0.92rem;
                    line-height: 1.5;
                    text-decoration: none;
                    transition: background-color 0.2s ease, color 0.2s ease;
                }
                .ag-loading-bot-link strong {
                    margin-left: 5px;
                    color: #ffffff;
                    font-weight: 700;
                }
                .ag-loading-bot-link:hover {
                    background: #ffffff;
                    color: #050505;
                }
                .ag-loading-bot-link:hover strong {
                    color: #050505;
                }
                .ag-loading-bot-link:focus-visible {
                    outline: 2px solid #ffffff;
                    outline-offset: 5px;
                }
                @keyframes agLoaderProgress {
                    from { transform: translateX(-110%); }
                    to { transform: translateX(290%); }
                }
            `}</style>
            <div
                className={`ag-loading-screen${isReady ? ' is-ready' : ''}`}
                role="status"
                aria-live="polite"
            >
                <div className="ag-loading-content">
                    <span className="ag-loading-icon" aria-hidden="true">
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                            <path
                                d="M21 4.5L2.8 11.6C2 11.9 2 13 2.8 13.3L7.4 14.9L17.4 8.6L9.7 16.2L9.5 20.1C9.5 20.8 10.3 21.2 10.9 20.7L13.5 18.4L17.8 21.5C18.5 22 19.5 21.6 19.7 20.8L22.2 5.9C22.4 5 21.8 4.2 21 4.5Z"
                                fill="currentColor"
                            />
                        </svg>
                    </span>
                    <p className="ag-loading-kicker">AtomGlide Music</p>
                    <h2 className="ag-loading-title">Загружаем музыку</h2>
                    <p className="ag-loading-copy">{statusText}</p>
                    <div className="ag-loading-progress" aria-hidden="true">
                        <span />
                    </div>
                    <a
                        href="https://t.me/atomusic_bot"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ag-loading-bot-link"
                    >
                        Открыть бота
                        <strong>@atomusic_bot</strong>
                    </a>
                </div>
            </div>
        </>
    );
}
