"use client";

import { usePathname } from "next/navigation";
import { type ReactNode, useLayoutEffect, useRef } from "react";

export function PageContent({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const previousPathname = useRef(pathname);
  const mainRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    if (previousPathname.current === pathname) return;
    previousPathname.current = pathname;
    // Only animate committed path changes, not the first paint or query edits.
    mainRef.current?.setAttribute("data-route-entering", "");
  }, [pathname]);

  return (
    <main key={pathname} ref={mainRef} className="page-content">
      {children}
    </main>
  );
}
