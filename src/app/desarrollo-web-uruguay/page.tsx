import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { BreadcrumbJsonLd } from "@/components/seo/BreadcrumbJsonLd";
import { CTASection } from "@/components/sections/CTASection";
import { cardSurfaceClass } from "@/components/ui/Card";
import { Section, SectionHeader } from "@/components/ui/Section";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildMetadata({
  title: "Desarrollo web a medida para empresas en Uruguay",
  path: "/desarrollo-web-uruguay",
  description:
    "Desarrollo web a medida en Uruguay: creamos paneles internos, integramos herramientas y automatizamos tareas repetitivas para tu empresa.",
});

export default function DesarrolloWebUruguayPage() {
  return (
    <div className="page-theme page-theme-home">
      <BreadcrumbJsonLd
        items={[
          { name: "Inicio", path: "/" },
          {
            name: "Desarrollo web en Uruguay",
            path: "/desarrollo-web-uruguay",
          },
        ]}
      />
      <Section className="pt-10 sm:pt-14 lg:pt-16">
        <div className="scroll-reveal reveal-up">
          <SectionHeader
            eyebrow="Sistemas web para empresas"
            title="Desarrollo web a medida para empresas en Uruguay"
            text="Si tu equipo copia datos entre herramientas o pierde tiempo buscando qué quedó pendiente, podemos ordenar ese proceso con un panel, una integración o una automatización a medida."
            heading="h1"
          />
          <Link
            href="/contacto"
            className="mb-8 inline-flex min-h-11 items-center rounded-xl bg-neon-mint px-5 py-3 text-sm font-semibold text-ink-900 transition-colors hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neon-mint"
          >
            Consultar por un sistema a medida
          </Link>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {[
            [
              "Paneles y herramientas internas",
              "Reuní consultas, estados o información de trabajo en un panel para que tu equipo sepa qué está pendiente sin revisar varias planillas.",
            ],
            [
              "Integraciones entre sistemas",
              "Si tu web recibe una solicitud, podemos evaluar cómo pasar esos datos al sistema que ya usás sin copiarlos a mano, según las integraciones disponibles.",
            ],
            [
              "Automatización de tareas",
              "Definimos qué pasos se pueden automatizar, como enviar un aviso o registrar una solicitud, y cuáles conviene que siga revisando una persona.",
            ],
          ].map(([title, text], index) => (
            <article
              key={title}
              className={`scroll-reveal stagger-card ${cardSurfaceClass} p-5 transition hover:border-neon-cyan/30 hover:bg-ink-850 sm:p-6`}
              style={{ "--stagger-delay": `${index * 100}ms` } as CSSProperties}
            >
              <h2 className="font-heading text-xl font-semibold text-white">
                {title}
              </h2>
              <p className="mt-3 text-sm leading-7 text-zinc-400">{text}</p>
            </article>
          ))}
        </div>
      </Section>
      <Section className="pt-0">
        <div className="scroll-reveal reveal-up max-w-3xl rounded-3xl border border-neon-cyan/20 bg-ink-900/70 p-6 sm:p-10">
          <h2 className="font-heading text-2xl font-semibold text-white sm:text-3xl">
            Qué necesitamos para orientarte
          </h2>
          <p className="mt-4 text-base leading-7 text-zinc-300">
            Contanos qué tarea repetís, de dónde salen los datos y qué herramientas
            usa tu equipo. Con eso podemos definir un primer alcance y revisar
            qué se puede integrar con lo que ya usás.
          </p>
          <div className="mt-6 flex flex-wrap gap-4 text-sm font-semibold">
            <Link
              href="/contacto"
              className="text-neon-mint underline underline-offset-4 hover:text-white"
            >
              Consultar por un desarrollo a medida
            </Link>
            <Link
              href="/servicios#soluciones-a-medida"
              className="text-neon-cyan underline underline-offset-4 hover:text-white"
            >
              Ver soluciones a medida
            </Link>
            <Link
              href="/diseno-web-uruguay"
              className="text-neon-cyan underline underline-offset-4 hover:text-white"
            >
              Ver diseño web para presentar mi empresa
            </Link>
          </div>
        </div>
      </Section>
      <CTASection />
    </div>
  );
}
