"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

const projects = [
  {
    name: "Casa Protegida",
    href: "/proyectos/casa-protegida",
    image: "/images/projects/casa-protegida-inicio.webp",
    alt: "Vista de la página de inicio de Casa Protegida",
  },
  {
    name: "Polarizados del Este",
    href: "/proyectos/polarizados-del-este",
    image: "/images/screenpde02.png",
    alt: "Portada de Polarizados del Este con sus tarjetas de servicios",
  },
];

const count = projects.length;
const slides = [
  { project: projects[count - 1], index: count - 1, copy: "before" },
  ...projects.map((project, index) => ({ project, index, copy: null })),
  { project: projects[0], index: 0, copy: "after" },
];

const logicalIndex = (slot: number) => (slot - 1 + count) % count;

const controlClass =
  "grid size-11 shrink-0 place-items-center rounded-full border border-white/15 text-zinc-100 hover:border-neon-mint hover:text-neon-mint focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon-mint";

export function HeroProjectCarousel() {
  const viewport = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);
  const settleTimer = useRef<number | undefined>(undefined);

  useLayoutEffect(() => {
    const track = viewport.current;
    if (!track) return;
    track.dataset.loopReady = "true";
    let width = 0;
    const align = () => {
      if (track.clientWidth === width) return;
      width = track.clientWidth;
      track.scrollTo({ left: (activeRef.current + 1) * width, behavior: "instant" });
    };
    align();
    const observer = new ResizeObserver(align);
    observer.observe(track);
    return () => {
      observer.disconnect();
      window.clearTimeout(settleTimer.current);
      delete track.dataset.loopReady;
    };
  }, []);

  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setReducedMotion(preference.matches);
    const updateVisibility = () => setVisible(document.visibilityState === "visible");
    updatePreference();
    updateVisibility();
    preference.addEventListener("change", updatePreference);
    document.addEventListener("visibilitychange", updateVisibility);
    return () => {
      preference.removeEventListener("change", updatePreference);
      document.removeEventListener("visibilitychange", updateVisibility);
    };
  }, []);

  const step = useCallback((direction: -1 | 1) => {
    const track = viewport.current;
    if (!track || !track.clientWidth) return;
    const width = track.clientWidth;
    let slot = Math.round(track.scrollLeft / width);
    if (slot <= 0 || slot >= count + 1) {
      slot = slot <= 0 ? count : 1;
      track.scrollTo({ left: slot * width, behavior: "instant" });
    }
    track.scrollTo({
      left: (slot + direction) * width,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }, []);

  const rotating = playing && !hovered && !reducedMotion && visible;

  useEffect(() => {
    if (!rotating) return;
    const timer = window.setTimeout(() => step(1), 6500);
    return () => window.clearTimeout(timer);
  }, [active, step, rotating]);

  function moveManually(direction: -1 | 1) {
    setPlaying(false);
    step(direction);
  }

  return (
    <section
      aria-label="Proyectos en producción"
      aria-roledescription="carrusel"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setHovered(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") setHovered(false);
      }}
      onFocusCapture={(event) => {
        if (event.target.matches(":focus-visible")) setPlaying(false);
      }}
      className="min-w-0 rounded-3xl border border-white/10 bg-ink-900 p-3 shadow-[0_24px_80px_-48px_rgba(20,184,166,0.45)] sm:p-4"
    >
      <div className="flex items-center justify-between gap-2 pb-2 pl-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-neon-mint">
          Proyectos en producción
        </p>
        <div className="flex gap-1">
          {!reducedMotion && (
            <button type="button" aria-label={playing ? "Pausar rotación automática" : "Reanudar rotación automática"} title={playing ? "Pausar" : "Reanudar"} aria-controls="hero-projects" onClick={() => setPlaying((value) => !value)} className={controlClass}>
              {playing ? <Pause className="size-4" aria-hidden="true" /> : <Play className="size-4" aria-hidden="true" />}
            </button>
          )}
          <button type="button" aria-label="Proyecto anterior" aria-controls="hero-projects" onClick={() => moveManually(-1)} className={controlClass}>
            <ArrowLeft className="size-4" aria-hidden="true" />
          </button>
          <button type="button" aria-label="Proyecto siguiente" aria-controls="hero-projects" onClick={() => moveManually(1)} className={controlClass}>
            <ArrowRight className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>
      <div
        id="hero-projects"
        ref={viewport}
        tabIndex={0}
        aria-label="Capturas de proyectos. Usá las flechas o deslizá horizontalmente."
        role="group"
        onPointerDown={() => setPlaying(false)}
        onKeyDown={(event) => {
          if (event.target !== event.currentTarget) return;
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
          event.preventDefault();
          moveManually(event.key === "ArrowRight" ? 1 : -1);
        }}
        onScroll={({ currentTarget: track }) => {
          if (!track.clientWidth) return;
          const slot = Math.max(0, Math.min(count + 1, Math.round(track.scrollLeft / track.clientWidth)));
          const current = logicalIndex(slot);
          activeRef.current = current;
          setActive(current);
          window.clearTimeout(settleTimer.current);
          // The two edge panes look identical to their corresponding real pane.
          // Jump to the real pane only after the gesture has settled.
          settleTimer.current = window.setTimeout(() => {
            const width = track.clientWidth;
            if (!width) return;
            const end = Math.round(track.scrollLeft / width);
            if ((end === 0 || end === count + 1) && Math.abs(track.scrollLeft - end * width) < 2) {
              track.scrollTo({ left: (logicalIndex(end) + 1) * width, behavior: "instant" });
            }
          }, 150);
        }}
        className="group/carousel relative flex max-w-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon-mint"
      >
        {slides.map(({ project, index, copy }) => (
          <article key={copy ?? project.name} data-project-copy={copy ?? undefined} aria-hidden={copy ? true : undefined} inert={Boolean(copy) || index !== active} className={`w-full min-w-0 shrink-0 snap-start snap-always ${copy ? "hidden group-data-[loop-ready=true]/carousel:block" : ""}`}>
            <div data-hero-project-image={copy ? undefined : true} className="relative aspect-[4/3] overflow-hidden rounded-xl border border-white/10 bg-ink-950 sm:aspect-[16/11]">
              <Image src={project.image} alt={copy ? "" : project.alt} fill preload={!copy && index === 0} sizes="(min-width: 1280px) 500px, (min-width: 1024px) 44vw, 92vw" className="object-cover object-top" />
            </div>
            <div className="flex min-h-14 flex-wrap items-center justify-between gap-x-3 px-2 pt-2">
              <p className="font-heading text-base font-semibold text-white sm:text-lg">{project.name}</p>
              <Link tabIndex={copy ? -1 : undefined} aria-label={`Ver caso de ${project.name}`} href={project.href} className="inline-flex min-h-11 items-center gap-2 rounded-sm text-sm font-semibold text-zinc-200 underline decoration-white/25 underline-offset-4 hover:text-neon-mint focus-visible:outline focus-visible:outline-2 focus-visible:outline-neon-mint">
                Ver caso
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </article>
        ))}
      </div>
      <div className="flex items-center justify-between gap-2 border-t border-white/10 px-2 pt-2 text-xs text-zinc-400">
        <span aria-live={rotating ? "off" : "polite"}>{active + 1} de {projects.length}<span className="sr-only">: {projects[active].name}</span></span>
        <span className="lg:hidden" aria-hidden="true">Deslizá para ver más</span>
      </div>
    </section>
  );
}
