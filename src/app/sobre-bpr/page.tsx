import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { BreadcrumbJsonLd } from "@/components/seo/BreadcrumbJsonLd";
import { JsonLd } from "@/components/seo/JsonLd";
import { Section, SectionHeader } from "@/components/ui/Section";
import { siteConfig } from "@/config/site";
import { buildMetadata } from "@/lib/seo/metadata";

const path = "/sobre-bpr";
const linkClass = "inline-flex min-h-11 items-center gap-2 rounded-sm text-sm font-semibold text-neon-mint underline underline-offset-4 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neon-mint";

export const metadata: Metadata = buildMetadata({
  title: "Sobre BPR Soluciones: quién está detrás de tu web",
  description: "Conocé a Pablo Pérez, responsable de BPR Soluciones en Uruguay, nuestra forma de desarrollar páginas web a medida y dos proyectos reales.",
  path,
});

const steps = [
  { title: "Entender antes de proponer", text: "Conversamos sobre tu negocio, el público al que querés llegar y lo que necesitás resolver. Definimos el alcance antes de empezar." },
  { title: "Construir a medida", text: "Organizamos la información, diseñamos para celulares y desarrollamos con código propio, sin depender de plantillas prediseñadas." },
  { title: "Probar, publicar y medir", text: "Revisamos los recorridos, formularios y enlaces de contacto; preparamos la web para buscadores y configuramos la medición según el alcance acordado." },
];

export default function SobreBprPage() {
  const url = new URL(path, siteConfig.domain).toString();
  const organizationId = `${siteConfig.domain}/#organization`;
  const personId = `${url}#pablo-perez`;

  return (
    <div className="page-theme page-theme-home">
      <BreadcrumbJsonLd items={[{ name: "Inicio", path: "/" }, { name: "Sobre BPR", path }]} />
      <JsonLd data={{
        "@context": "https://schema.org",
        "@graph": [
          { "@type": "AboutPage", "@id": `${url}#webpage`, url, name: "Sobre BPR Soluciones", inLanguage: "es-UY", about: [{ "@id": organizationId }, { "@id": personId }], isPartOf: { "@id": `${siteConfig.domain}/#website` } },
          { "@type": "Person", "@id": personId, name: "Pablo Pérez", url, worksFor: { "@id": organizationId }, knowsAbout: ["Diseño web", "Desarrollo web", "Automatización", "Integraciones"] },
        ],
      }} />
      <Section className="pt-10 sm:pt-14 lg:pt-16">
        <SectionHeader eyebrow="Sobre BPR · Uruguay" title="Quién está detrás de tu próxima web" text="Un trato directo y un desarrollo pensado para las necesidades de tu negocio." heading="h1" />
        <div className="grid min-w-0 gap-6 rounded-3xl border border-neon-mint/20 bg-ink-900/70 p-5 sm:p-8 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] md:items-center">
          <div className="min-w-0">
            <div aria-hidden="true" className="mb-5 flex size-16 items-center justify-center rounded-2xl border border-neon-mint/30 bg-neon-mint/10 font-heading text-2xl font-semibold text-neon-mint">PP</div>
            <h2 className="break-words font-heading text-3xl font-semibold text-white sm:text-4xl">Pablo Pérez</h2>
            <p className="mt-2 text-sm font-semibold text-neon-mint">Responsable de BPR Soluciones</p>
          </div>
          <div className="min-w-0 space-y-4 text-base leading-7 text-zinc-300">
            <p>Trabajo en el diseño y desarrollo de páginas web, automatizaciones e integraciones para negocios de Uruguay. En BPR, cada proyecto comienza entendiendo qué vendés y cómo trabajan tus clientes.</p>
            <p>Mi objetivo es que tengas una web que represente bien tu empresa, facilite las consultas y pueda evolucionar cuando el negocio lo necesite.</p>
            <Link href="/contacto" className={linkClass}>Hablemos de tu proyecto <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" /></Link>
          </div>
        </div>
      </Section>
      <Section className="pt-0">
        <SectionHeader eyebrow="Método de trabajo" title="Así abordamos cada proyecto" />
        <ol className="grid min-w-0 gap-4 md:grid-cols-3">
          {steps.map((step, i) => (
            <li key={step.title} className="min-w-0 rounded-2xl border border-white/10 bg-ink-900/70 p-5 sm:p-6">
              <span className="font-heading text-sm font-bold text-neon-mint">0{i + 1}</span>
              <h3 className="mt-3 font-heading text-xl font-semibold text-white">{step.title}</h3>
              <p className="mt-2 text-sm leading-7 text-zinc-300">{step.text}</p>
            </li>
          ))}
        </ol>
      </Section>
      <Section className="pt-0">
        <SectionHeader eyebrow="Experiencia aplicada" title="Conocé dos proyectos en producción" text="Podés ver qué problema resolvimos, cómo organizamos cada sitio y visitar las webs reales." />
        <div className="grid min-w-0 gap-4 md:grid-cols-2">
          <article className="min-w-0 rounded-2xl border border-white/10 bg-ink-900/70 p-5 sm:p-6">
            <h3 className="font-heading text-2xl font-semibold text-white">Casa Protegida</h3>
            <p className="mt-3 text-sm leading-7 text-zinc-300">Servicios organizados por tipo de espacio, galería de instalaciones y un camino directo al presupuesto por WhatsApp.</p>
            <Link href="/proyectos/casa-protegida" className={linkClass}>Ver caso Casa Protegida <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" /></Link>
          </article>
          <article className="min-w-0 rounded-2xl border border-white/10 bg-ink-900/70 p-5 sm:p-6">
            <h3 className="font-heading text-2xl font-semibold text-white">Polarizados del Este</h3>
            <p className="mt-3 text-sm leading-7 text-zinc-300">Páginas por rubro de servicio y una galería que permite comparar trabajos antes de pedir asesoramiento.</p>
            <Link href="/proyectos/polarizados-del-este" className={linkClass}>Ver caso Polarizados del Este <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" /></Link>
          </article>
        </div>
        <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2">
          <Link href="/diseno-web-uruguay" className={linkClass}>Diseño web para empresas</Link>
          <Link href="/desarrollo-web-uruguay" className={linkClass}>Desarrollo e integraciones a medida</Link>
          <Link href="/servicios" className={linkClass}>Ver planes y servicios</Link>
        </div>
      </Section>
    </div>
  );
}
