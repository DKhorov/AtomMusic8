"use client";
import { useEffect, useRef, useCallback, useImperativeHandle, forwardRef } from 'react';
import styles from './LyricCardStudio.module.css';

export function formatLinesCountRu(n) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return `${n} строка`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${n} строки`;
  return `${n} строк`;
}

const FRAME_PAD_Y = 9;

const LyricCardRoller = forwardRef(function LyricCardRoller(
  {
    lyrics,
    frameLines,
    lightMode,
    snapEnabled = true,
    initialScrollLine = null,
    initialScrollTop = null,
    scrollTriggerKey = 0,
    onSelectionChange,
    onFrameLinesChange,
    onScrollTopChange,
    onScrollLockChange,
  },
  ref
) {
  const viewportRef = useRef(null);
  const scrollerRef = useRef(null);
  const spacerTopRef = useRef(null);
  const spacerBottomRef = useRef(null);
  const linesContainerRef = useRef(null);
  const frameRef = useRef(null);
  const badgeRef = useRef(null);
  const progressThumbRef = useRef(null);

  const rawLinesRef = useRef([]);
  const lineElsRef = useRef([]);
  const frameLinesRef = useRef(frameLines);
  const customFrameHeightRef = useRef(null);
  const snapEnabledRef = useRef(snapEnabled);
  const lastSelectionKeyRef = useRef('');
  const rafIdRef = useRef(null);
  const snapTimerRef = useRef(null);
  const inertiaRafRef = useRef(null);
  const programmaticUntilRef = useRef(0);
  const isDraggingRef = useRef(false);
  const isResizingRef = useRef(false);

  const dragRef = useRef({
    startY: 0,
    startScrollTop: 0,
    moved: false,
    velocity: 0,
    lastY: 0,
    lastTime: 0,
  });

  const onSelectionRef = useRef(onSelectionChange);
  const onFrameLinesRef = useRef(onFrameLinesChange);
  const onScrollTopRef = useRef(onScrollTopChange);
  const onScrollLockRef = useRef(onScrollLockChange);
  const savedScrollTopRef = useRef(0);

  useEffect(() => {
    onSelectionRef.current = onSelectionChange;
  }, [onSelectionChange]);

  useEffect(() => {
    onFrameLinesRef.current = onFrameLinesChange;
  }, [onFrameLinesChange]);

  useEffect(() => {
    onScrollTopRef.current = onScrollTopChange;
  }, [onScrollTopChange]);

  useEffect(() => {
    onScrollLockRef.current = onScrollLockChange;
  }, [onScrollLockChange]);

  useEffect(() => {
    snapEnabledRef.current = snapEnabled;
  }, [snapEnabled]);

  const getLineHeight = useCallback(() => {
    if (!viewportRef.current) return 38;
    const val = parseFloat(getComputedStyle(viewportRef.current).getPropertyValue('--roller-line-height'));
    return Number.isFinite(val) && val > 18 ? val : 38;
  }, []);

  const updateProgressBar = useCallback(() => {
    const scroller = scrollerRef.current;
    const thumb = progressThumbRef.current;
    if (!scroller || !thumb) return;
    const maxScroll = Math.max(1, scroller.scrollHeight - scroller.clientHeight);
    const ratio = Math.max(0, Math.min(1, scroller.scrollTop / maxScroll));
    const thumbH = Math.max(
      10,
      Math.min(100, (scroller.clientHeight / Math.max(1, scroller.scrollHeight)) * 100)
    );
    thumb.style.height = `${thumbH}%`;
    thumb.style.top = `${ratio * (100 - thumbH)}%`;
  }, []);

  const updateGeometry = useCallback((animate = false) => {
    const viewport = viewportRef.current;
    const frame = frameRef.current;
    const spacerTop = spacerTopRef.current;
    const spacerBottom = spacerBottomRef.current;
    if (!viewport || !frame || !spacerTop || !spacerBottom) return;

    const lineH = getLineHeight();
    const viewportH = viewport.clientHeight || 380;
    const targetH =
      customFrameHeightRef.current !== null
        ? customFrameHeightRef.current
        : frameLinesRef.current * lineH + FRAME_PAD_Y * 2;
    const minH = lineH + FRAME_PAD_Y * 2;
    const maxH = Math.min(viewportH - 52, 7 * lineH + FRAME_PAD_Y * 2);
    const frameH = Math.max(minH, Math.min(maxH, targetH));

    frame.style.transition = animate ? 'height 180ms cubic-bezier(0.22, 1, 0.36, 1)' : 'none';
    frame.style.height = `${frameH}px`;

    const frameTopOffset = Math.max(20, Math.round((viewportH - frameH) / 2));
    const extraBottom = Math.round(frameH * 0.45);
    spacerTop.style.height = `${frameTopOffset + FRAME_PAD_Y}px`;
    spacerBottom.style.height = `${frameTopOffset + extraBottom}px`;

    updateProgressBar();
  }, [getLineHeight, updateProgressBar]);

  const evaluateSelection = useCallback((forceEmit = false) => {
    const lineEls = lineElsRef.current;
    const rawLines = rawLinesRef.current;
    const frame = frameRef.current;
    if (!frame) return;

    const hasAnyText = rawLines.some((l) => l.trim().length > 0);
    if (!lineEls.length || !hasAnyText) {
      if (badgeRef.current) badgeRef.current.textContent = '0 строк';
      if (forceEmit || lastSelectionKeyRef.current !== '') {
        lastSelectionKeyRef.current = '';
        onSelectionRef.current?.([]);
      }
      return;
    }

    const frameRect = frame.getBoundingClientRect();
    if (frameRect.height === 0) return;

    const captured = [];
    let nonEmptyCount = 0;

    for (let i = 0; i < lineEls.length; i++) {
      const el = lineEls[i];
      const rect = el.getBoundingClientRect();
      const midY = (rect.top + rect.bottom) * 0.5;
      const inside = midY >= frameRect.top + 1 && midY <= frameRect.bottom - 1;

      if (inside) {
        if (!el.classList.contains(styles.rollerLineActive)) {
          el.classList.add(styles.rollerLineActive);
        }
        const text = rawLines[i];
        captured.push(text);
        if (text.trim().length > 0) nonEmptyCount++;
      } else {
        if (el.classList.contains(styles.rollerLineActive)) {
          el.classList.remove(styles.rollerLineActive);
        }
      }
    }

    let start = 0;
    let end = captured.length - 1;
    while (start <= end && captured[start].trim() === '') start++;
    while (end >= start && captured[end].trim() === '') end--;
    const cleaned = start <= end ? captured.slice(start, end + 1) : [];

    if (badgeRef.current) {
      badgeRef.current.textContent = formatLinesCountRu(nonEmptyCount);
    }

    updateProgressBar();

    const key = cleaned.join('\u0001');
    if (forceEmit || key !== lastSelectionKeyRef.current) {
      lastSelectionKeyRef.current = key;
      onSelectionRef.current?.(cleaned);
    }
  }, [updateProgressBar]);

  const scrollToLineIndex = useCallback((index, smooth = true) => {
    const scroller = scrollerRef.current;
    const frame = frameRef.current;
    const lineEls = lineElsRef.current;
    if (!scroller || !frame || !lineEls.length) return;

    const safeIdx = Math.max(0, Math.min(lineEls.length - 1, index));
    const targetEl = lineEls[safeIdx];
    if (!targetEl) return;

    const frameRect = frame.getBoundingClientRect();
    const elRect = targetEl.getBoundingClientRect();
    const desiredTop = frameRect.top + FRAME_PAD_Y;
    const targetScrollTop = Math.max(0, scroller.scrollTop + (elRect.top - desiredTop));

    programmaticUntilRef.current = performance.now() + 420;
    scroller.scrollTo({
      top: targetScrollTop,
      behavior: smooth ? 'smooth' : 'instant',
    });
  }, []);

  const stepBy = useCallback((deltaLines) => {
    const lineEls = lineElsRef.current;
    const rawLines = rawLinesRef.current;
    if (!lineEls.length) return;
    const firstActive = lineEls.findIndex((el) => el.classList.contains(styles.rollerLineActive));
    let targetIdx = (firstActive >= 0 ? firstActive : 0) + deltaLines;

    while (
      targetIdx >= 0 &&
      targetIdx < rawLines.length &&
      rawLines[targetIdx].trim() === '' &&
      targetIdx + Math.sign(deltaLines) >= 0 &&
      targetIdx + Math.sign(deltaLines) < rawLines.length
    ) {
      targetIdx += Math.sign(deltaLines);
    }

    targetIdx = Math.max(0, Math.min(lineEls.length - 1, targetIdx));
    scrollToLineIndex(targetIdx, true);
  }, [scrollToLineIndex]);

  useImperativeHandle(
    ref,
    () => ({
      stepBy,
      scrollToLineIndex,
      getScrollTop: () => scrollerRef.current?.scrollTop ?? savedScrollTopRef.current ?? 0,
      setScrollTop: (topPx) => {
        if (!scrollerRef.current) return;
        const safe = Math.max(0, Number(topPx) || 0);
        savedScrollTopRef.current = safe;
        programmaticUntilRef.current = performance.now() + 250;
        scrollerRef.current.scrollTop = safe;
        evaluateSelection(false);
      },
      refreshGeometry: () => {
        const prevTop = savedScrollTopRef.current;
        updateGeometry(false);
        if (scrollerRef.current && prevTop > 0 && scrollerRef.current.scrollTop === 0) {
          scrollerRef.current.scrollTop = prevTop;
        }
        evaluateSelection(false);
      },
    }),
    [stepBy, scrollToLineIndex, updateGeometry, evaluateSelection]
  );

  const scheduleSnap = useCallback(() => {
    if (!snapEnabledRef.current || isDraggingRef.current || isResizingRef.current) return;
    if (performance.now() < programmaticUntilRef.current) return;

    clearTimeout(snapTimerRef.current);
    snapTimerRef.current = setTimeout(() => {
      if (isDraggingRef.current || isResizingRef.current || !snapEnabledRef.current) return;
      const scroller = scrollerRef.current;
      const frame = frameRef.current;
      const lineEls = lineElsRef.current;
      if (!scroller || !frame || !lineEls.length) return;

      const frameRect = frame.getBoundingClientRect();
      const targetTop = frameRect.top + FRAME_PAD_Y;
      let bestEl = null;
      let bestDist = Infinity;

      for (let i = 0; i < lineEls.length; i++) {
        const rect = lineEls[i].getBoundingClientRect();
        const dist = Math.abs(rect.top - targetTop);
        if (dist < bestDist) {
          bestDist = dist;
          bestEl = lineEls[i];
        }
      }

      if (bestEl && bestDist > 1.5 && bestDist < getLineHeight() * 0.65) {
        const diff = bestEl.getBoundingClientRect().top - targetTop;
        programmaticUntilRef.current = performance.now() + 280;
        scroller.scrollTo({
          top: scroller.scrollTop + diff,
          behavior: 'smooth',
        });
      }
    }, 150);
  }, [getLineHeight]);

  // Rebuild DOM lines cleanly when lyrics change
  useEffect(() => {
    const container = linesContainerRef.current;
    if (!container) return;

    const split = String(lyrics || '').split(/\r?\n/);
    rawLinesRef.current = split;
    container.innerHTML = '';
    const els = [];

    const frag = document.createDocumentFragment();
    split.forEach((line, idx) => {
      const div = document.createElement('div');
      const isEmpty = line.trim().length === 0;
      div.className = isEmpty
        ? `${styles.rollerLine} ${styles.rollerLineEmpty}`
        : styles.rollerLine;
      div.dataset.index = String(idx);
      div.textContent = isEmpty ? '\u00A0' : line;
      frag.appendChild(div);
      els.push(div);
    });
    container.appendChild(frag);
    lineElsRef.current = els;

    updateGeometry(false);
    const id = requestAnimationFrame(() => {
      if (initialScrollTop !== null && initialScrollTop !== undefined && Number.isFinite(initialScrollTop)) {
        if (scrollerRef.current) {
          programmaticUntilRef.current = performance.now() + 300;
          scrollerRef.current.scrollTop = Math.max(0, initialScrollTop);
          savedScrollTopRef.current = Math.max(0, initialScrollTop);
        }
      } else if (initialScrollLine !== null && initialScrollLine !== undefined) {
        scrollToLineIndex(initialScrollLine, false);
      }
      evaluateSelection(true);
    });

    return () => cancelAnimationFrame(id);
  }, [lyrics, initialScrollLine, initialScrollTop, scrollTriggerKey, updateGeometry, scrollToLineIndex, evaluateSelection]);

  // Sync frame line count updates
  useEffect(() => {
    frameLinesRef.current = frameLines;
    customFrameHeightRef.current = null;
    updateGeometry(true);
    const id = requestAnimationFrame(() => evaluateSelection(true));
    const t = setTimeout(() => evaluateSelection(true), 200);
    return () => {
      cancelAnimationFrame(id);
      clearTimeout(t);
    };
  }, [frameLines, updateGeometry, evaluateSelection]);

  // Prevent native text selection inside the scroll roller panel
  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return undefined;
    const prevent = (e) => e.preventDefault();
    viewport.addEventListener('selectstart', prevent);
    return () => viewport.removeEventListener('selectstart', prevent);
  }, []);

  // ResizeObserver for responsive viewport height
  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(() => {
      updateGeometry(false);
      evaluateSelection(false);
    });
    ro.observe(viewport);
    return () => ro.disconnect();
  }, [updateGeometry, evaluateSelection]);

  // Scroll, touch (page-scroll-locked), wheel containment, and mouse pointer drag-to-scroll listeners
  useEffect(() => {
    const viewport = viewportRef.current;
    const scroller = scrollerRef.current;
    if (!viewport || !scroller) return undefined;

    let isTouchDragging = false;
    const touchState = {
      startX: 0,
      startY: 0,
      startScrollTop: 0,
      lastX: 0,
      lastY: 0,
      lastTime: 0,
      velocity: 0,
      moved: false,
    };

    const getMaxScroll = () => Math.max(0, scroller.scrollHeight - scroller.clientHeight);

    const onScroll = () => {
      savedScrollTopRef.current = scroller.scrollTop;
      onScrollTopRef.current?.(scroller.scrollTop);
      if (rafIdRef.current) return;
      rafIdRef.current = requestAnimationFrame(() => {
        rafIdRef.current = null;
        evaluateSelection(false);
        scheduleSnap();
      });
    };

    const startInertia = (initialVelocity) => {
      let v = initialVelocity;
      const glide = () => {
        if (Math.abs(v) < 0.35) {
          scheduleSnap();
          return;
        }
        const maxScroll = getMaxScroll();
        const nextTop = Math.max(0, Math.min(maxScroll, scroller.scrollTop + v));
        const hitBoundary = nextTop === scroller.scrollTop;
        scroller.scrollTop = nextTop;
        if (hitBoundary) {
          scheduleSnap();
          return;
        }
        v *= 0.93;
        inertiaRafRef.current = requestAnimationFrame(glide);
      };
      inertiaRafRef.current = requestAnimationFrame(glide);
    };

    // Direct touch handling inside the white box: locks main page scroll 100% on iOS Safari & Android
    const onTouchStart = (e) => {
      if (e.touches.length !== 1) return;
      if (e.target instanceof Element && e.target.closest('button')) return;
      cancelAnimationFrame(inertiaRafRef.current);
      clearTimeout(snapTimerRef.current);

      const t = e.touches[0];
      isTouchDragging = true;
      isDraggingRef.current = true;
      touchState.startX = t.clientX;
      touchState.startY = t.clientY;
      touchState.startScrollTop = scroller.scrollTop;
      touchState.lastX = t.clientX;
      touchState.lastY = t.clientY;
      touchState.lastTime = performance.now();
      touchState.velocity = 0;
      touchState.moved = false;

      viewport.classList.add(styles.rollerViewportActive);
      onScrollLockRef.current?.(true);
    };

    const onTouchMove = (e) => {
      if (!isTouchDragging || e.touches.length !== 1) return;
      // Hard-lock outer page scroll while swiping subtitles inside the white roller
      e.preventDefault();
      e.stopPropagation();

      const t = e.touches[0];
      const dy = t.clientY - touchState.startY;
      if (Math.abs(dy) > 3) touchState.moved = true;

      const now = performance.now();
      const dt = Math.max(8, now - touchState.lastTime);
      const stepY = t.clientY - touchState.lastY;
      const instantV = -(stepY / dt) * 16;
      touchState.velocity = touchState.velocity * 0.35 + instantV * 0.65;
      touchState.lastX = t.clientX;
      touchState.lastY = t.clientY;
      touchState.lastTime = now;

      const maxScroll = getMaxScroll();
      scroller.scrollTop = Math.max(0, Math.min(maxScroll, touchState.startScrollTop - dy));
    };

    const onTouchEnd = () => {
      if (!isTouchDragging) return;
      isTouchDragging = false;
      isDraggingRef.current = false;
      viewport.classList.remove(styles.rollerViewportActive);
      onScrollLockRef.current?.(false);

      if (!touchState.moved) {
        const hit = document.elementFromPoint(touchState.lastX, touchState.lastY)?.closest('[data-index]');
        if (hit && hit.dataset.index !== undefined) {
          scrollToLineIndex(Number(hit.dataset.index), true);
        }
        return;
      }

      if (Math.abs(touchState.velocity) > 1.0) {
        startInertia(touchState.velocity);
      } else {
        scheduleSnap();
      }
    };

    // Keep trackpad/mouse wheel scroll strictly inside the roller (no scroll chaining to main page)
    const onWheel = (e) => {
      if (e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      e.stopPropagation();
      cancelAnimationFrame(inertiaRafRef.current);
      const lineMultiplier = e.deltaMode === 1 ? getLineHeight() : e.deltaMode === 2 ? scroller.clientHeight : 1;
      const deltaY = e.deltaY * lineMultiplier;
      const maxScroll = getMaxScroll();
      scroller.scrollTop = Math.max(0, Math.min(maxScroll, scroller.scrollTop + deltaY));
    };

    const onPointerDown = (e) => {
      if (e.pointerType === 'touch' || e.button !== 0) return;
      cancelAnimationFrame(inertiaRafRef.current);
      clearTimeout(snapTimerRef.current);

      isDraggingRef.current = true;
      dragRef.current = {
        startY: e.clientY,
        startScrollTop: scroller.scrollTop,
        moved: false,
        velocity: 0,
        lastY: e.clientY,
        lastTime: performance.now(),
      };
      scroller.classList.add(styles.rollerScrollerDragging);
      scroller.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e) => {
      if (!isDraggingRef.current || isTouchDragging) return;
      const d = dragRef.current;
      const dy = e.clientY - d.startY;
      if (Math.abs(dy) > 4) d.moved = true;
      if (!d.moved) return;

      const now = performance.now();
      const dt = Math.max(8, now - d.lastTime);
      const stepY = e.clientY - d.lastY;
      d.velocity = -(stepY / dt) * 16;
      d.lastY = e.clientY;
      d.lastTime = now;

      scroller.scrollTop = Math.max(0, Math.min(getMaxScroll(), d.startScrollTop - dy));
    };

    const endDrag = (e) => {
      if (!isDraggingRef.current || isTouchDragging) return;
      isDraggingRef.current = false;
      scroller.classList.remove(styles.rollerScrollerDragging);
      try {
        scroller.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }

      const d = dragRef.current;
      if (!d.moved) {
        const hit = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-index]');
        if (hit && hit.dataset.index !== undefined) {
          scrollToLineIndex(Number(hit.dataset.index), true);
        }
        return;
      }

      if (Math.abs(d.velocity) > 1.2) {
        startInertia(d.velocity);
      } else {
        scheduleSnap();
      }
    };

    scroller.addEventListener('scroll', onScroll, { passive: true });
    viewport.addEventListener('touchstart', onTouchStart, { passive: true });
    viewport.addEventListener('touchmove', onTouchMove, { passive: false });
    viewport.addEventListener('touchend', onTouchEnd, { passive: true });
    viewport.addEventListener('touchcancel', onTouchEnd, { passive: true });
    viewport.addEventListener('wheel', onWheel, { passive: false });
    scroller.addEventListener('pointerdown', onPointerDown);
    scroller.addEventListener('pointermove', onPointerMove);
    scroller.addEventListener('pointerup', endDrag);
    scroller.addEventListener('pointercancel', endDrag);

    return () => {
      scroller.removeEventListener('scroll', onScroll);
      viewport.removeEventListener('touchstart', onTouchStart);
      viewport.removeEventListener('touchmove', onTouchMove);
      viewport.removeEventListener('touchend', onTouchEnd);
      viewport.removeEventListener('touchcancel', onTouchEnd);
      viewport.removeEventListener('wheel', onWheel);
      scroller.removeEventListener('pointerdown', onPointerDown);
      scroller.removeEventListener('pointermove', onPointerMove);
      scroller.removeEventListener('pointerup', endDrag);
      scroller.removeEventListener('pointercancel', endDrag);
      onScrollLockRef.current?.(false);
      cancelAnimationFrame(rafIdRef.current);
      cancelAnimationFrame(inertiaRafRef.current);
      clearTimeout(snapTimerRef.current);
    };
  }, [evaluateSelection, scheduleSnap, scrollToLineIndex, getLineHeight]);

  // Direct top/bottom handle drag-to-resize on the selection frame
  const startFrameResize = (direction) => (e) => {
    e.stopPropagation();
    e.preventDefault();
    const frame = frameRef.current;
    const viewport = viewportRef.current;
    if (!frame || !viewport) return;

    const handleEl = e.currentTarget;
    isResizingRef.current = true;
    onScrollLockRef.current?.(true);
    handleEl.setPointerCapture(e.pointerId);
    frame.classList.add(styles.rollerFrameResizing);

    const startY = e.clientY;
    const startH = frame.getBoundingClientRect().height;
    const lineH = getLineHeight();
    const pad = FRAME_PAD_Y * 2;
    const viewportH = viewport.clientHeight || 380;
    const minH = lineH + pad;
    const maxH = Math.min(viewportH - 52, 7 * lineH + pad);

    const preventTouchScroll = (ev) => {
      ev.preventDefault();
    };
    window.addEventListener('touchmove', preventTouchScroll, { passive: false });

    const onMove = (ev) => {
      const delta = (ev.clientY - startY) * direction * 2;
      customFrameHeightRef.current = Math.max(minH, Math.min(maxH, startH + delta));
      updateGeometry(false);
      evaluateSelection(false);
    };

    const onUp = (ev) => {
      isResizingRef.current = false;
      onScrollLockRef.current?.(false);
      frame.classList.remove(styles.rollerFrameResizing);
      window.removeEventListener('touchmove', preventTouchScroll);
      try {
        handleEl.releasePointerCapture(ev.pointerId);
      } catch {
        // ignore
      }
      handleEl.removeEventListener('pointermove', onMove);
      handleEl.removeEventListener('pointerup', onUp);
      handleEl.removeEventListener('pointercancel', onUp);

      const approx = Math.max(
        1,
        Math.min(7, Math.round((frame.getBoundingClientRect().height - pad) / lineH))
      );
      frameLinesRef.current = approx;
      customFrameHeightRef.current = null;
      updateGeometry(true);
      onFrameLinesRef.current?.(approx);
      setTimeout(() => {
        evaluateSelection(true);
        scheduleSnap();
      }, 190);
    };

    handleEl.addEventListener('pointermove', onMove);
    handleEl.addEventListener('pointerup', onUp);
    handleEl.addEventListener('pointercancel', onUp);
  };

  const hasText = String(lyrics || '').trim().length > 0;

  return (
    <div
      ref={viewportRef}
      className={`${styles.rollerViewport} ${lightMode ? styles.rollerViewportLight : ''}`}
    >
      <div
        ref={scrollerRef}
        className={styles.rollerScroller}
        tabIndex={0}
        aria-label="Прокрутите текст песни под рамку выбора"
      >
        <div ref={spacerTopRef} className={styles.rollerSpacer} />
        <div ref={linesContainerRef} className={styles.rollerLines} />
        <div ref={spacerBottomRef} className={styles.rollerSpacer} />
      </div>

      {!hasText && (
        <div className={styles.rollerEmptyState}>
          Выберите трек AtomGlide или вставьте свой текст
        </div>
      )}

      <div className={`${styles.rollerFade} ${styles.rollerFadeTop}`} aria-hidden="true" />
      <div className={`${styles.rollerFade} ${styles.rollerFadeBottom}`} aria-hidden="true" />

      <div ref={frameRef} className={styles.rollerFrame}>
        <button
          type="button"
          className={`${styles.frameResizeHandle} ${styles.frameResizeHandleTop}`}
          onPointerDown={startFrameResize(-1)}
          aria-label="Изменить высоту рамки сверху"
          title="Потяните, чтобы изменить высоту рамки"
        >
          <span />
        </button>

        <span ref={badgeRef} className={styles.frameLiveBadge}>
          {formatLinesCountRu(frameLines)}
        </span>

        <button
          type="button"
          className={`${styles.frameResizeHandle} ${styles.frameResizeHandleBottom}`}
          onPointerDown={startFrameResize(1)}
          aria-label="Изменить высоту рамки снизу"
          title="Потяните, чтобы изменить высоту рамки"
        >
          <span />
        </button>
      </div>

      <div className={styles.rollerProgress} aria-hidden="true">
        <div ref={progressThumbRef} className={styles.rollerProgressThumb} />
      </div>
    </div>
  );
});

export default LyricCardRoller;
