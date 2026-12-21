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
    "Diseñamos páginas web para empresas en Uruguay: servicios claros, navegación desde el celular y contacto por WhatsApp o formulario. Mirá dos casos reales y compará los planes.",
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

const projects = [
  {
    name: "Casa Protegida",
    label: "Redes de protección",
    title: "Trabajos visibles y consultas desde el celular",
    text: "Organizamos los servicios y las fotos de instalaciones para que el visitante vea ejemplos y pueda consultar por WhatsApp.",
    href: "/proyectos/casa-protegida",
  },
  {
    name: "Polarizados del Este",
    label: "Polarizados, detailing y cartelería",
    title: "Servicios por rubro y galería de trabajos",
    text: "Ordenamos una oferta que va más allá del auto y conectamos las páginas de servicio con una galería de ejemplos antes de pedir asesoramiento.",
    href: "/proyectos/polarizados-del-este",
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
        <SectionHeader
          eyebrow="Proyectos de BPR"
          title="Dos ejemplos de diseño web para empresas"
          text="Mirá cómo organizamos la información, los trabajos y el contacto para negocios con necesidades distintas."
          heading="h2"
        />
        <div className="grid gap-5 md:grid-cols-2">
          {projects.map((project) => (
            <article
              key={project.name}
              className={`${cardSurfaceClass} flex h-full flex-col border-neon-cyan/20 p-6 transition-colors hover:border-neon-cyan/40 sm:p-8`}
            >
              <p className="text-xs font-semibold uppercase tracking-wider text-neon-mint">
                {project.label}
              </p>
              <h3 className="mt-3 font-heading text-2xl font-semibold text-white">
                {project.name}
              </h3>
              <p className="mt-2 font-semibold text-zinc-100">{project.title}</p>
              <p className="mt-2 text-sm leading-7 text-zinc-300">{project.text}</p>
              <div className="mt-auto pt-4">
                <Link
                  href={project.href}
                  className="inline-flex min-h-11 items-center font-semibold text-neon-cyan underline underline-offset-4 hover:text-white focus-visible:rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neon-cyan"
                >
                  Ver el caso de {project.name}
                </Link>
              </div>
            </article>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
          <Link
            href="/servicios"
            className="inline-flex min-h-11 items-center text-neon-mint underline underline-offset-4 hover:text-white"
          >
            Ver planes y precios
          </Link>
          <Link
            href="/desarrollo-web-uruguay"
            className="inline-flex min-h-11 items-center text-neon-cyan underline underline-offset-4 hover:text-white"
          >
            Ver integraciones y desarrollo a medida
          </Link>
        </div>
      </Section>
      <CTASection />
    </div>
  );
}
