"use client";

import {
  Bot,
  ChevronDown,
  FolderKanban,
  Gauge,
  LineChart,
  Star,
  SearchCheck,
} from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";
import { useEffect, useRef, useState } from "react";
import { cardSurfaceClass } from "@/components/ui/Card";

// Verified summary from the Google Business Profile, 21 Dec 2026.
const googleReviewCount = 4;
const googleRating = "5,0";
const googleBusinessUrl = "https://share.google/UrT0Lj4z0n8rvxSNJ";

// Short excerpts, in the original wording, from the two written reviews.
const googleReviewExcerpts = [
  { author: "Polarizados Del Este", text: "Tremendo trabajo en el diseño y funcionalidad de la página web", shortened: true },
  { author: "Fernanda Barboza", text: "hicieron que una tarea que yo sentía complicada se hiciera muy sencilla.", shortened: false },
];

const items = [
  {
    label: "Posicionamiento Google",
    description: "Optimizamos tu web para búsquedas de Google",
    icon: SearchCheck,
  },
  {
    label: "Core Web Vitals",
    description:
      "Optimización de velocidad y experiencia de usuario para mejorar el rendimiento.",
    icon: Gauge,
  },
  {
    label: "Analytics integrado",
    description:
      "Conocé cuántas personas visitan tu sitio y qué acciones generan más consultas.",
    icon: LineChart,
  },
  {
    label: "Automatización IA",
    description: "Ahorra tiempo, responde antes, genera ventas",
    icon: Bot,
  },
  {
    label: "Nuestros proyectos",
    description:
      "Conocé algunos de los proyectos que desarrollamos para nuestros clientes.",
    icon: FolderKanban,
    href: "/proyectos",
  },
];

export function TrustBar() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    let frameId = 0;

    if (!section || revealed) {
      return;
    }

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (prefersReducedMotion) {
      frameId = window.requestAnimationFrame(() => setRevealed(true));
      return () => window.cancelAnimationFrame(frameId);
    }

    const revealIfVisible = () => {
      const { bottom, top } = section.getBoundingClientRect();

      if (top < window.innerHeight * 0.92 && bottom > 0) {
        setRevealed(true);
        observer.disconnect();
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting || entry.intersectionRatio > 0) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -8% 0px",
      },
    );

    observer.observe(section);
    revealIfVisible();
    window.addEventListener("scroll", revealIfVisible, { passive: true });
    window.addEventListener("resize", revealIfVisible);

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", revealIfVisible);
      window.removeEventListener("resize", revealIfVisible);
    };
  }, [revealed]);

  return (
    <section
      ref={sectionRef}
      aria-label="Confianza"
      className="px-4 sm:px-6 lg:px-8"
    >
      <section
        id="resenas"
        aria-labelledby="resenas-heading"
        className="mx-auto mb-4 max-w-6xl scroll-mt-36 rounded-2xl border border-white/10 bg-ink-900 p-4 sm:p-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
          <div className="min-w-0">
            <p className="eyebrow">Opiniones en Google</p>
            <h2 id="resenas-heading" className="mt-2 font-heading text-xl font-semibold text-white sm:text-2xl">
              Lo que dicen nuestros clientes
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-zinc-200">
            <span aria-hidden="true" className="flex shrink-0 gap-0.5 text-amber-300">
              {Array.from({ length: 5 }, (_, index) => (
                <Star key={index} className="size-4 fill-current" />
              ))}
            </span>
            <span className="font-semibold tabular-nums">
              {googleRating} de 5 · {googleReviewCount} reseñas
            </span>
          </div>
        </div>
        <ul aria-label="Extractos de reseñas de Google" className="mt-4 grid gap-3 sm:grid-cols-2">
          {googleReviewExcerpts.map(({ author, text, shortened }) => (
            <li key={text} className="min-w-0 rounded-xl border border-white/10 bg-white/[0.035] p-4">
              <blockquote className="break-words text-sm leading-relaxed text-zinc-100">
                <p>“{text}{shortened ? "…" : ""}”</p>
              </blockquote>
              <p className="mt-3 break-words text-sm font-semibold text-zinc-100">{author}</p>
              <p className="mt-1 text-xs text-zinc-400">Extracto de una reseña de Google · 5 de 5</p>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
          <p className="text-xs leading-relaxed text-zinc-400">
            Las otras dos valoraciones son de 5 estrellas y no incluyen texto.
          </p>
          <a
            href={googleBusinessUrl}
            className="inline-flex min-h-10 items-center rounded-sm text-sm font-semibold text-neon-mint underline underline-offset-4 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neon-mint"
          >
            Ver las 4 reseñas en Google
          </a>
        </div>
      </section>
      <div className="mx-auto grid max-w-6xl grid-cols-2 items-start gap-3 md:grid-cols-5">
        {items.map(({ label, description, icon: Icon, href }, index) => (
          <article
            key={label}
            className={`stagger-card ${cardSurfaceClass} relative min-w-0 transition ${
              revealed ? "is-visible" : ""
            } ${openIndex === index ? "z-30" : "z-0"} ${
              openIndex === index
                ? "border-neon-mint/70 bg-ink-850 shadow-glow"
                : "border-transparent bg-ink-900 hover:border-neon-cyan/30 hover:bg-ink-850"
            }`}
            style={{ "--stagger-delay": `${index * 80}ms` } as CSSProperties}
          >
            <button
              type="button"
              aria-expanded={openIndex === index}
              aria-controls={`trust-panel-${index}`}
              onClick={() =>
                setOpenIndex((current) => (current === index ? null : index))
              }
              className="relative z-10 flex min-h-20 min-w-0 w-full cursor-pointer items-center gap-3 rounded-2xl px-3 py-4 text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-neon-mint/70"
            >
              <Icon
                className="size-5 shrink-0 text-neon-mint"
                aria-hidden="true"
              />
              <h2 className="min-w-0 flex-1 break-words text-sm font-semibold text-zinc-100">
                {label}
              </h2>
              <ChevronDown
                className={`size-4 shrink-0 text-zinc-500 transition ${
                  openIndex === index ? "rotate-180 text-neon-cyan" : ""
                }`}
                aria-hidden="true"
              />
            </button>
            <div
              id={`trust-panel-${index}`}
              className={`grid overflow-hidden px-3 transition-[grid-template-rows,opacity,transform] duration-300 ease-out ${
                openIndex === index
                  ? "grid-rows-[1fr] opacity-100"
                  : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="min-h-0 overflow-hidden">
                <p className="pb-4 pl-8 pt-1 text-xs leading-5 text-zinc-400">
                  {description}
                </p>
                {href ? (
                  <Link
                    href={href}
                    className="mb-4 ml-8 inline-flex text-xs font-semibold text-neon-mint underline underline-offset-4 transition hover:text-white"
                  >
                    Ver nuestros proyectos
                  </Link>
                ) : null}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
