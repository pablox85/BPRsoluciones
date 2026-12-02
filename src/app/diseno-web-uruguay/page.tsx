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
    "Diseñamos páginas web para empresas en Uruguay: servicios claros, navegación desde el celular y contacto por WhatsApp o formulario. Mirá un caso real y los planes.",
});

const principles = [
  {
    title: "Servicios fáciles de encontrar",
    text: "Ordenamos lo que ofrecés, a quién atendés y qué trabajos podés mostrar para que el visitante sepa si tu servicio es lo que necesita antes de escribirte.",
  },
  {
    title: "Pensada para el celular",
    text: "Adaptamos textos, imágenes y navegación a pantallas chicas. La información importante tiene que leerse sin ampliar la pantalla ni recorrer un menú largo.",
  },
  {
    title: "Contacto a mano",
    text: "Ubicamos WhatsApp o el formulario donde el visitante ya tiene la información necesaria para consultar.",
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
            title="Diseño web para empresas en Uruguay"
            text="Diseñamos páginas para que tus clientes entiendan qué hacés, vean ejemplos de tu trabajo y sepan cómo pedirte un presupuesto."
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
            Casa Protegida: una web para mostrar trabajos y recibir consultas
          </h2>
          <p className="mt-4 text-base leading-7 text-zinc-300">
            Casa Protegida instala redes de protección. Organizamos sus
            servicios y fotos para que el visitante pueda ver ejemplos de
            instalación y consultar por WhatsApp desde el celular.
          </p>
          <div className="mt-6 flex flex-wrap gap-4 text-sm font-semibold">
            <Link
              href="/proyectos/casa-protegida"
              className="inline-flex min-h-11 items-center text-neon-cyan underline underline-offset-4 hover:text-white"
            >
              Ver el caso de Casa Protegida
            </Link>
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
              Ver integraciones y desarrollo a medida
            </Link>
          </div>
        </div>
      </Section>
      <CTASection />
    </div>
  );
}
