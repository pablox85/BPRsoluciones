"use client";

import { useCallback, useEffect, useRef, useState, type MouseEvent, type PointerEvent, type RefObject } from "react";

const STORAGE_KEY = "bpr-seo-diagnostic-position";
const MARGIN = 16;
type Side = "left" | "right";
type Position = { x: number; y: number };
type Preference = { side: Side; bottomPercent: number };

function safeArea() {
  const probe = document.createElement("div");
  probe.style.cssText = "position:fixed;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)";
  document.body.appendChild(probe);
  const css = getComputedStyle(probe);
  const area = {
    top: parseFloat(css.paddingTop) || 0,
    right: parseFloat(css.paddingRight) || 0,
    bottom: parseFloat(css.paddingBottom) || 0,
    left: parseFloat(css.paddingLeft) || 0,
  };
  probe.remove();
  return area;
}

function readPreference(): Preference {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    if (saved && (saved.side === "left" || saved.side === "right") &&
        typeof saved.bottomPercent === "number" && Number.isFinite(saved.bottomPercent)) {
      return { side: saved.side, bottomPercent: Math.max(0, Math.min(100, saved.bottomPercent)) };
    }
  } catch { /* Storage may be unavailable. */ }
  return { side: "left", bottomPercent: 20 };
}

export function useDraggableDiagnostic(buttonRef: RefObject<HTMLButtonElement | null>, onActivate: () => void) {
  const [position, setPosition] = useState<Position | null>(null);
  const [dragging, setDragging] = useState(false);
  const preference = useRef<Preference>({ side: "left", bottomPercent: 20 });
  const current = useRef<Position | null>(null);
  const area = useRef({ top: 0, right: 0, bottom: 0, left: 0 });
  const drag = useRef({ pointerId: -1, startX: 0, startY: 0, initialX: 0, initialY: 0, moved: false });

  const update = useCallback((next: Position) => {
    current.current = next;
    setPosition(next);
  }, []);

  const bounds = useCallback((button: HTMLButtonElement) => {
    return {
      left: MARGIN + area.current.left,
      right: Math.max(MARGIN + area.current.left, innerWidth - button.offsetWidth - MARGIN - area.current.right),
      top: MARGIN + area.current.top,
      bottom: Math.max(MARGIN + area.current.top, innerHeight - button.offsetHeight - MARGIN - area.current.bottom),
    };
  }, []);

  const clamp = useCallback((next: Position, button: HTMLButtonElement) => {
    const limit = bounds(button);
    return { x: Math.max(limit.left, Math.min(next.x, limit.right)), y: Math.max(limit.top, Math.min(next.y, limit.bottom)) };
  }, [bounds]);

  useEffect(() => {
    function place() {
      const button = buttonRef.current;
      if (!button || drag.current.pointerId !== -1) return;
      area.current = safeArea();
      const limit = bounds(button);
      const saved = preference.current;
      update(clamp({
        x: saved.side === "left" ? limit.left : limit.right,
        y: innerHeight - button.offsetHeight - innerHeight * saved.bottomPercent / 100 - area.current.bottom,
      }, button));
    }
    preference.current = readPreference();
    const frame = requestAnimationFrame(place);
    const observer = new ResizeObserver(place);
    if (buttonRef.current) observer.observe(buttonRef.current);
    window.addEventListener("resize", place);
    window.visualViewport?.addEventListener("resize", place);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", place);
      window.visualViewport?.removeEventListener("resize", place);
    };
  }, [buttonRef, bounds, clamp, update]);

  function pointerDown(event: PointerEvent<HTMLButtonElement>) {
    if (!event.isPrimary || event.button !== 0 || drag.current.pointerId !== -1) return;
    const box = event.currentTarget.getBoundingClientRect();
    drag.current = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, initialX: box.x, initialY: box.y, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function pointerMove(event: PointerEvent<HTMLButtonElement>) {
    const state = drag.current;
    if (event.pointerId !== state.pointerId) return;
    const dx = event.clientX - state.startX;
    const dy = event.clientY - state.startY;
    if (!state.moved && Math.hypot(dx, dy) < 6) return;
    state.moved = true;
    setDragging(true);
    update(clamp({ x: state.initialX + dx, y: state.initialY + dy }, event.currentTarget));
  }

  function finish(event: PointerEvent<HTMLButtonElement>) {
    const state = drag.current;
    if (event.pointerId !== state.pointerId) return;
    state.pointerId = -1;
    setDragging(false);
    const button = event.currentTarget;
    if (button.hasPointerCapture(event.pointerId)) button.releasePointerCapture(event.pointerId);
    if (!state.moved || !current.current) return;
    const limit = bounds(button);
    const side: Side = current.current.x + button.offsetWidth / 2 < innerWidth / 2 ? "left" : "right";
    const next = clamp({ x: side === "left" ? limit.left : limit.right, y: current.current.y }, button);
    update(next);
    preference.current = { side, bottomPercent: (innerHeight - next.y - button.offsetHeight - area.current.bottom) / innerHeight * 100 };
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(preference.current)); }
    catch { /* The position still works without persistence. */ }
  }

  function activate(event: MouseEvent<HTMLButtonElement>) {
    if (event.detail !== 0 && drag.current.moved) {
      event.preventDefault();
      drag.current.moved = false;
      return;
    }
    onActivate();
  }

  return {
    dragging,
    style: position ? { left: position.x, top: position.y, bottom: "auto" } : undefined,
    pointerDown, pointerMove, finish, activate,
  };
}
