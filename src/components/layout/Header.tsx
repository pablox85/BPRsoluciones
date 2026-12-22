"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type CSSProperties, type MouseEvent, useEffect, useLayoutEffect, useRef, useState } from "react";
import { navLinks } from "@/config/site";
import { Logo } from "@/components/ui/Logo";

export function Header({ showDiagnostic = false }: { showDiagnostic?: boolean }) {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuDialogRef = useRef<HTMLDialogElement>(null);
  const menuTriggerRef = useRef<HTMLButtonElement>(null);
  const mobileCloseButtonRef = useRef<HTMLButtonElement>(null);
  const closingAnimationsRef = useRef<Animation[] | null>(null);
  const menuLinks = showDiagnostic
    ? [...navLinks.slice(0, -1), { href: "/#diagnostico-seo", label: "Diagnóstico SEO" }, ...navLinks.slice(-1)]
    : navLinks;
  const currentSection = navLinks.find(
    ({ href }) =>
      pathname === href || (href !== "/" && pathname.startsWith(`${href}/`)),
  );
  const currentSectionLabel =
    currentSection?.href === "/proyectos"
      ? "Proyectos"
      : (currentSection?.label ?? "Secciones");

  useLayoutEffect(() => {
    if (window.location.hash) return;

    const scrollRoot = document.documentElement;
    const previousScrollBehavior = scrollRoot.style.scrollBehavior;

    scrollRoot.style.scrollBehavior = "auto";
    window.scrollTo(0, 0);

    const frameId = window.requestAnimationFrame(() => {
      scrollRoot.style.scrollBehavior = previousScrollBehavior;
    });

    return () => {
      window.cancelAnimationFrame(frameId);
      scrollRoot.style.scrollBehavior = previousScrollBehavior;
    };
  }, [pathname]);

  useEffect(() => {
    const desktopLayout = window.matchMedia("(min-width: 1280px)");
    const closeAtDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) menuDialogRef.current?.close();
    };

    desktopLayout.addEventListener("change", closeAtDesktop);
    return () => desktopLayout.removeEventListener("change", closeAtDesktop);
  }, []);

  useLayoutEffect(() => {
    if (!isMenuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isMenuOpen]);

  // Keep the native modal (and backdrop) active until the last exit animation
  // completes. Snapshot the current entrance state to avoid flashes on quick taps.
  function closeMenu() {
    const dialog = menuDialogRef.current;
    if (!dialog?.open || closingAnimationsRef.current) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
        typeof dialog.animate !== "function") {
      dialog.close();
      return;
    }

    const links = Array.from(dialog.querySelectorAll<HTMLAnchorElement>(".mobile-menu-link"));
    const frames = links.map((link) => {
      const style = getComputedStyle(link);
      return { opacity: style.opacity, transform: style.transform };
    });
    dialog.dataset.closing = "true";
    const animations: Animation[] = [];
    closingAnimationsRef.current = animations;
    try {
      const maxDelay = Math.max(0, Math.min(links.length - 1, 9)) * 30;
      links.forEach((link, index) => {
        animations.push(link.animate(
          [frames[index], { opacity: 0, transform: "translateY(-8px)" }],
          {
            duration: 180,
            delay: Math.min(links.length - 1 - index, 9) * 30,
            easing: "cubic-bezier(0.4, 0, 0.6, 1)",
            fill: "both",
          },
        ));
      });
      animations.push(dialog.animate(
        [{ opacity: 1 }, { opacity: 0 }],
        { duration: 90, delay: maxDelay + 90, easing: "ease-out", fill: "both" },
      ));
      void Promise.allSettled(animations.map((animation) => animation.finished)).then(() => {
        if (closingAnimationsRef.current === animations && dialog.open) dialog.close();
      });
    } catch {
      dialog.close();
    }
  }

  function openMenu(event: MouseEvent<HTMLButtonElement>) {
    const dialog = menuDialogRef.current;
    if (!dialog || dialog.open) return;

    menuTriggerRef.current = event.currentTarget;
    dialog.showModal();
    setIsMenuOpen(true);
    const activeLink = dialog.querySelector<HTMLAnchorElement>(
      'a[aria-current="page"]',
    );
    (activeLink ?? mobileCloseButtonRef.current)?.focus({ preventScroll: true });
  }

  return (
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-5 lg:px-8">
      <div className="navbar-frame relative mx-auto flex min-h-16 w-full max-w-7xl items-center justify-between gap-2 rounded-[1.35rem] border border-white/[0.1] bg-ink-950/80 px-3 shadow-[0_16px_45px_rgba(1,13,15,0.3),inset_0_1px_0_rgba(223,255,250,0.05)] backdrop-blur-2xl sm:px-5">
        <svg
          aria-hidden="true"
          className="navbar-border-beam pointer-events-none absolute inset-0 size-full"
        >
          <rect pathLength="1000" />
        </svg>
        <div className="w-[clamp(5.75rem,24vw,10rem)] shrink-0 [&_img]:max-w-full xl:w-auto">
          <Logo />
        </div>
        <nav aria-label="Accesos destacados" className="flex min-w-0 flex-1 items-center gap-1.5 xl:hidden">
          <button
            type="button"
            aria-controls="mobile-navigation-dialog"
            aria-haspopup="dialog"
            aria-expanded={isMenuOpen}
            aria-label={currentSection ? `Sección actual: ${currentSectionLabel}. Abrir menú` : "Abrir menú"}
            onClick={openMenu}
            className={`flex min-h-11 min-w-0 flex-1 items-center justify-center gap-1 rounded-xl border px-1.5 py-1.5 text-center text-[0.7rem] font-semibold leading-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon-mint sm:text-sm ${currentSection ? "border-neon-mint/55 bg-neon-mint/15 text-neon-mint" : "border-white/15 bg-white/[0.04] text-zinc-200"}`}
          >
            <span className="min-w-0 break-words">{currentSectionLabel}</span>
            <span aria-hidden="true" className="grid w-4 shrink-0 gap-[3px]">
              <span className="h-px rounded-full bg-current" />
              <span className="h-px rounded-full bg-current" />
              <span className="h-px rounded-full bg-current" />
            </span>
          </button>
          <Link
            href={pathname === "/contacto" ? "/" : "/contacto"}
            className="flex min-h-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.035] px-2 text-center text-[0.7rem] font-semibold text-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon-mint sm:px-3 sm:text-sm"
          >
            {pathname === "/contacto" ? "Inicio" : "Contacto"}
          </Link>
        </nav>
        <nav
          id="main-navigation"
          aria-label="Principal"
          className="hidden items-center gap-1 xl:flex"
        >
          {menuLinks.map((link) =>
            (() => {
              const isActive =
                pathname === link.href ||
                (link.href !== "/" && pathname.startsWith(`${link.href}/`));
              const isContact = link.href === "/contacto";

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex relative min-h-10 items-center justify-center whitespace-nowrap rounded-xl px-2 text-center text-[0.7rem] font-semibold transition duration-200 hover:-translate-y-1 hover:border-neon-cyan/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon-mint focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950 xl:px-2 xl:text-xs 2xl:px-3 2xl:text-sm ${
                    isContact
                      ? "border border-neon-mint/45 bg-neon-mint px-3 text-ink-950 shadow-[0_0_24px_rgba(0,255,198,0.16),inset_0_1px_0_rgba(255,255,255,0.35)] hover:bg-white xl:px-3 2xl:px-4"
                      : isActive
                        ? "premium-surface border-neon-mint/35 bg-[linear-gradient(145deg,rgba(24,47,49,0.78),rgba(10,24,27,0.72))] text-white shadow-[inset_0_1px_0_rgba(223,255,250,0.035)] lg:border-neon-mint/35 lg:bg-white/[0.08] lg:shadow-[inset_0_0_0_1px_rgba(114,231,206,0.16)]"
                        : "border border-white/10 bg-[linear-gradient(145deg,rgba(24,47,49,0.62),rgba(10,24,27,0.56))] text-zinc-300 shadow-[inset_0_1px_0_rgba(223,255,250,0.035)] hover:bg-ink-850 hover:text-white lg:border-transparent lg:bg-transparent lg:shadow-none lg:hover:bg-white/[0.05]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })(),
          )}
        </nav>
      </div>
      <dialog
        ref={menuDialogRef}
        id="mobile-navigation-dialog"
        aria-labelledby="mobile-navigation-title"
        className="fixed inset-x-0 top-3 mx-auto mb-0 mt-0 box-border max-h-[calc(100dvh_-_1.5rem)] w-[calc(100dvw_-_1.5rem)] min-w-0 max-w-lg overflow-y-auto overscroll-contain rounded-[1.35rem] border border-white/15 bg-ink-950 p-3 text-white shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm xl:hidden"
        onCancel={(event) => {
          event.preventDefault();
          closeMenu();
        }}
        onClose={() => {
          const animations = closingAnimationsRef.current;
          closingAnimationsRef.current = null;
          animations?.forEach((animation) => animation.cancel());
          if (menuDialogRef.current) delete menuDialogRef.current.dataset.closing;
          setIsMenuOpen(false);
          if (menuTriggerRef.current?.getClientRects().length) {
            menuTriggerRef.current.focus({ preventScroll: true });
          }
        }}
        onClick={(event) => {
          if (event.target !== event.currentTarget) return;
          const { left, right, top, bottom } =
            event.currentTarget.getBoundingClientRect();
          if (
            event.clientX < left ||
            event.clientX > right ||
            event.clientY < top ||
            event.clientY > bottom
          ) {
            closeMenu();
          }
        }}
        onKeyDown={(event) => {
          if (event.key !== "Tab") return;
          const focusable = Array.from(
            event.currentTarget.querySelectorAll<HTMLElement>(
              'button:not([disabled]), a[href]',
            ),
          );
          const first = focusable[0];
          const last = focusable[focusable.length - 1];
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last?.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first?.focus();
          }
        }}
      >
        <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-3">
          <h2 id="mobile-navigation-title" className="px-2 text-lg font-semibold">
            Menú
          </h2>
          <button
            ref={mobileCloseButtonRef}
            type="button"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-white/15 px-3 text-sm font-semibold transition-colors hover:bg-white/10 motion-reduce:transition-none"
            onClick={closeMenu}
          >
            Cerrar
          </button>
        </div>
        <nav aria-label="Principal" className="grid min-w-0 gap-2 pt-3">
          {menuLinks.map((link, index) => {
            const isActive =
              pathname === link.href ||
              (link.href !== "/" && pathname.startsWith(`${link.href}/`));

            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive ? "page" : undefined}
                onClick={(event) => {
                  if (closingAnimationsRef.current) {
                    event.preventDefault();
                    return;
                  }
                  closeMenu();
                }}
                style={{ "--mobile-menu-delay": `${Math.min(index, 9) * 38}ms` } as CSSProperties}
                className={`mobile-menu-link flex min-h-11 min-w-0 items-center break-words rounded-xl border px-3 text-sm font-semibold transition-colors motion-reduce:transition-none ${
                  link.href === "/contacto"
                    ? "border-neon-mint/45 bg-neon-mint text-ink-950 hover:bg-white"
                    : isActive
                      ? "border-neon-mint/35 bg-white/[0.08] text-white"
                      : "border-transparent text-zinc-200 hover:bg-white/[0.06] hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      </dialog>
    </header>
  );
}
