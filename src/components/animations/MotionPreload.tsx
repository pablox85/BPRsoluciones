"use client";

import { useEffect } from "react";

export function MotionPreload() {
  useEffect(() => {
    let active = true;
    let frameId = 0;

    const enableMotion = () => {
      frameId = window.requestAnimationFrame(() => {
        if (active) {
          document.documentElement.classList.add("motion-ready");
        }
      });
    };

    // `document.fonts.ready` can remain pending during hydration in development,
    // leaving the global motion guard enabled forever. The first paint is already
    // protected by the requestAnimationFrame, so motion does not need to wait for
    // every font resource to settle.
    enableMotion();

    return () => {
      active = false;
      window.cancelAnimationFrame(frameId);
    };
  }, []);

  return null;
}
