import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { BreadcrumbJsonLd } from "@/components/seo/BreadcrumbJsonLd";
import { CTASection } from "@/components/sections/CTASection";
import { cardSurfaceClass } from "@/components/ui/Card";
import { Section, SectionHeader } from "@/components/ui/Section";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildMetadata({
  title: "Diseño web en Uruguay para empresas",
  path: "/diseno-web-uruguay",
  description:
    "Diseño web en Uruguay para empresas que necesitan presentar mejor sus servicios y generar consultas. Sitios claros, adaptados a celulares y preparados para crecer.",
});

const principles = [
  {
    title: "Información que se entiende",
    text: "Ordenamos servicios, mensajes y llamados a la acción para que quien llega a tu sitio sepa qué ofrecés y cómo puede contactarte.",
  },
  {
    title: "Diseño pensado para usar",
    text: "Cada página se adapta a celulares, tablets y computadoras. Priorizamos una navegación clara y una lectura cómoda en cada pantalla.",
  },
  {
    title: "Una base para crecer",
    text: "Diseñamos con estructura, rendimiento y medición en mente para que el sitio pueda sumar contenido, servicios y mejoras con el tiempo.",
  },
];

export default function DisenoWebUruguayPage() {
  return (
    <div className="page-theme page-theme-home">
      <BreadcrumbJsonLd
        items={[
          { name: "Inicio", path: "/" },
          { name: "Diseño web en Uruguay", path: "/diseno-web-uruguay" },
        ]}
      />
      <Section className="pt-10 sm:pt-14 lg:pt-16">
        <div className="scroll-reveal reveal-up">
          <SectionHeader
            eyebrow="Diseño web para empresas"
            title="Diseño web en Uruguay para explicar mejor lo que hace tu empresa"
            text="Creamos sitios claros y profesionales para presentar tus servicios, facilitar el contacto y acompañar el crecimiento de tu negocio."
            heading="h1"
          />
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {principles.map((principle, index) => (
            <article
              key={principle.title}
              className={`scroll-reveal stagger-card ${cardSurfaceClass} p-5 transition hover:border-neon-cyan/30 hover:bg-ink-850 sm:p-6`}
              style={{ "--stagger-delay": `${index * 100}ms` } as CSSProperties}
            >
              <h2 className="font-heading text-xl font-semibold text-white">
                {principle.title}
              </h2>
              <p className="mt-3 text-sm leading-7 text-zinc-400">
                {principle.text}
              </p>
            </article>
          ))}
        </div>
      </Section>
      <Section className="pt-0">
        <div className="scroll-reveal reveal-up max-w-3xl rounded-3xl border border-neon-cyan/20 bg-ink-900/70 p-6 sm:p-10">
          <h2 className="font-heading text-2xl font-semibold text-white sm:text-3xl">
            Definimos el alcance antes de diseñar
          </h2>
          <p className="mt-4 text-base leading-7 text-zinc-300">
            Una landing, un sitio corporativo y una solución a medida requieren
            estructuras distintas. Revisamos el objetivo de la web, los
            contenidos disponibles y el canal de contacto más útil para tu
            empresa antes de definir el trabajo.
          </p>
          <div className="mt-6 flex flex-wrap gap-4 text-sm font-semibold">
            <Link
              href="/servicios"
              className="text-neon-mint underline underline-offset-4 hover:text-white"
            >
              Ver planes y precios
            </Link>
            <Link
              href="/desarrollo-web-uruguay"
              className="text-neon-cyan underline underline-offset-4 hover:text-white"
            >
              Ver desarrollo web para empresas
            </Link>
          </div>
        </div>
      </Section>
      <CTASection />
    </div>
  );
}
