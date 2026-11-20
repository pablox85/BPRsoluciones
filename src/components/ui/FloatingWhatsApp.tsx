"use client";

import Link from "next/link";
import posthog from "posthog-js";
import { useCallback, useEffect, useRef, useState } from "react";
import { FaWhatsapp } from "react-icons/fa6";
import { siteConfig } from "@/config/site";

const BUTTON_SIZE = 56;
const MARGIN = 16;
const FOOTER_GAP = 0;
const DEFAULT_BOTTOM_PERCENT = 20;
const STORAGE_KEY = "bpr-whatsapp-position";
const FLOATING_WHATSAPP_STYLE =
  "floating-whatsapp fixed z-0 inline-flex isolate size-14 touch-none select-none items-center justify-center rounded-full border border-[#25D366]/80 bg-[#25D366] text-white shadow-[0_8px_30px_rgba(37,211,102,0.36)] hover:bg-[#32df78] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366]/80";

type Position = { x: number; y: number };
type Side = "left" | "right";
type SafeArea = { top: number; right: number; bottom: number; left: number };
type SavedPosition = { side: Side; bottomPercent: number };

const readSafeArea = (): SafeArea => {
  const probe = document.createElement("div");
  probe.style.cssText =
    "position:fixed;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);";
  document.body.appendChild(probe);
  const styles = window.getComputedStyle(probe);
  const safeArea = {
    top: Number.parseFloat(styles.paddingTop) || 0,
    right: Number.parseFloat(styles.paddingRight) || 0,
    bottom: Number.parseFloat(styles.paddingBottom) || 0,
    left: Number.parseFloat(styles.paddingLeft) || 0,
  };
  probe.remove();

  return safeArea;
};

const readSavedPosition = (): SavedPosition | null => {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return null;

    const position = JSON.parse(saved) as {
      side?: unknown;
      bottom?: unknown;
      bottomPercent?: unknown;
    };

    if (position.side !== "left" && position.side !== "right") return null;

    let bottomPercent: number;
    if (typeof position.bottomPercent === "number") {
      bottomPercent = position.bottomPercent;
    } else if (typeof position.bottom === "number") {
      // Migrate the previous pixel-based preference when present.
      bottomPercent = (position.bottom / window.innerHeight) * 100;
    } else {
      return null;
    }

    if (!Number.isFinite(bottomPercent) || bottomPercent < 0) return null;

    return { side: position.side, bottomPercent };
  } catch {
    return null;
  }
};

export function FloatingWhatsApp() {
  const [position, setPosition] = useState<Position | null>(null);
  const [isFooterCoveringButtonArea, setIsFooterCoveringButtonArea] =
    useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const safeAreaRef = useRef<SafeArea>({
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  });
  const sideRef = useRef<Side>("right");
  const bottomPercentRef = useRef(DEFAULT_BOTTOM_PERCENT);

  const drag = useRef({
    active: false,
    pointerId: 0,
    startX: 0,
    startY: 0,
    initialX: 0,
    initialY: 0,
    moved: false,
  });

  const getBounds = useCallback(
    () => ({
      left: MARGIN + safeAreaRef.current.left,
      right:
        window.innerWidth - BUTTON_SIZE - MARGIN - safeAreaRef.current.right,
      top: MARGIN + safeAreaRef.current.top,
      bottom:
        window.innerHeight - BUTTON_SIZE - MARGIN - safeAreaRef.current.bottom,
    }),
    [],
  );

  const clampPosition = useCallback(
    (x: number, y: number): Position => {
      const bounds = getBounds();

      return {
        x: Math.max(bounds.left, Math.min(x, bounds.right)),
        y: Math.max(bounds.top, Math.min(y, bounds.bottom)),
      };
    },
    [getBounds],
  );

  const getPositionForSide = useCallback(
    (side: Side, bottomPercent: number): Position => {
      const bounds = getBounds();
      const bottom =
        (window.innerHeight * bottomPercent) / 100 + safeAreaRef.current.bottom;

      const footer = document.querySelector("footer");
      const footerRect = footer?.getBoundingClientRect();
      const footerIsVisible =
        footerRect &&
        footerRect.top < window.innerHeight &&
        footerRect.bottom > 0;
      const footerSafeBottom = footerIsVisible
        ? footerRect.top - BUTTON_SIZE - FOOTER_GAP
        : bounds.bottom;

      return clampPosition(
        side === "left" ? bounds.left : bounds.right,
        Math.min(window.innerHeight - BUTTON_SIZE - bottom, footerSafeBottom),
      );
    },
    [clampPosition, getBounds],
  );

  const readFooterCoverage = useCallback(() => {
    const footerRect = document
      .querySelector("footer")
      ?.getBoundingClientRect();
    return Boolean(
      footerRect &&
      footerRect.top < BUTTON_SIZE + FOOTER_GAP &&
      footerRect.bottom > 0,
    );
  }, []);

  const overlapsHeroCta = useCallback((buttonPosition: Position) => {
    const ctaRect = document
      .querySelector("[data-hero-cta]")
      ?.getBoundingClientRect();

    if (!ctaRect) return false;

    return (
      buttonPosition.x < ctaRect.right &&
      buttonPosition.x + BUTTON_SIZE > ctaRect.left &&
      buttonPosition.y < ctaRect.bottom &&
      buttonPosition.y + BUTTON_SIZE > ctaRect.top
    );
  }, []);

  const isOverlappingHeroCta =
    typeof document !== "undefined" && position
      ? overlapsHeroCta(position)
      : false;

  const savePosition = (side: Side, bottomPercent: number) => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ side, bottomPercent }),
      );
    } catch {
      // Storage can be unavailable in private browsing modes.
    }
  };

  useEffect(() => {
    const initialize = () => {
      safeAreaRef.current = readSafeArea();
      const savedPosition = readSavedPosition();
      sideRef.current = savedPosition?.side ?? "right";
      bottomPercentRef.current =
        savedPosition?.bottomPercent ?? DEFAULT_BOTTOM_PERCENT;
      setIsFooterCoveringButtonArea(readFooterCoverage());
      setPosition(
        getPositionForSide(sideRef.current, bottomPercentRef.current),
      );
    };

    const frameId = window.requestAnimationFrame(initialize);

    return () => window.cancelAnimationFrame(frameId);
  }, [getPositionForSide, readFooterCoverage]);

  useEffect(() => {
    const handleScroll = () => {
      setIsFooterCoveringButtonArea(readFooterCoverage());
      setPosition((current) =>
        current
          ? getPositionForSide(sideRef.current, bottomPercentRef.current)
          : current,
      );
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [getPositionForSide, readFooterCoverage]);

  useEffect(() => {
    const handleResize = () => {
      safeAreaRef.current = readSafeArea();
      setIsFooterCoveringButtonArea(readFooterCoverage());
      setPosition((current) =>
        current
          ? getPositionForSide(sideRef.current, bottomPercentRef.current)
          : current,
      );
    };

    window.addEventListener("resize", handleResize);
    window.visualViewport?.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      window.visualViewport?.removeEventListener("resize", handleResize);
    };
  }, [getPositionForSide, readFooterCoverage]);

  const finishDrag = (element: HTMLAnchorElement) => {
    if (!drag.current.active) return;

    drag.current.active = false;
    setIsDragging(false);

    if (element.hasPointerCapture(drag.current.pointerId)) {
      element.releasePointerCapture(drag.current.pointerId);
    }

    setPosition((current) => {
      if (!current) return current;

      const side: Side =
        current.x + BUTTON_SIZE / 2 < window.innerWidth / 2 ? "left" : "right";
      const nextPosition = getPositionForSide(
        side,
        ((window.innerHeight -
          current.y -
          BUTTON_SIZE -
          safeAreaRef.current.bottom) /
          window.innerHeight) *
          100,
      );

      sideRef.current = side;
      bottomPercentRef.current =
        ((window.innerHeight -
          nextPosition.y -
          BUTTON_SIZE -
          safeAreaRef.current.bottom) /
          window.innerHeight) *
        100;
      savePosition(side, bottomPercentRef.current);

      return nextPosition;
    });
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    setIsDragging(true);

    drag.current = {
      active: true,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      initialX: position?.x ?? 0,
      initialY: position?.y ?? 0,
      moved: false,
    };

    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLAnchorElement>) => {
    if (!drag.current.active || event.pointerId !== drag.current.pointerId)
      return;

    const deltaX = event.clientX - drag.current.startX;
    const deltaY = event.clientY - drag.current.startY;

    if (Math.abs(deltaX) > 5 || Math.abs(deltaY) > 5) {
      drag.current.moved = true;
    }

    setPosition(
      clampPosition(
        drag.current.initialX + deltaX,
        drag.current.initialY + deltaY,
      ),
    );
  };

  if (!position) return null;

  return (
    <Link
      id="whatspp_FL"
      href={siteConfig.whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Hablar por WhatsApp"
      title="Hablar por WhatsApp"
      style={{ left: position.x, top: position.y }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={(event) => finishDrag(event.currentTarget)}
      onPointerCancel={(event) => finishDrag(event.currentTarget)}
      onClick={(event) => {
        if (drag.current.moved) {
          event.preventDefault();
          return;
        }

        if (
          process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim() &&
          process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim()
        ) {
          posthog.capture("whatsapp_contact_started", {
            placement: "floating_button",
          });
        }
      }}
      data-floating-whatsapp
      className={`${FLOATING_WHATSAPP_STYLE} ${isFooterCoveringButtonArea || isOverlappingHeroCta ? "pointer-events-none opacity-0" : ""} ${
        isDragging
          ? "transition-none"
          : "transition-[left,top,background-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
      }`}
    >
      <FaWhatsapp className="size-8" aria-hidden="true" />
    </Link>
  );
}
