import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BreadcrumbJsonLd } from "@/components/seo/BreadcrumbJsonLd";
import { Section, SectionHeader } from "@/components/ui/Section";
import { buildMetadata } from "@/lib/seo/metadata";

const path = "/proyectos/casa-protegida";
const clientUrl = "https://www.casaprotegida.uy/?utm_source=BprSoluciones";
const textLink =
  "inline-flex min-h-11 items-center rounded-sm text-sm font-semibold text-neon-mint underline underline-offset-4 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neon-mint";

export const metadata: Metadata = buildMetadata({
  title: "Casa Protegida: diseño web para una empresa de servicios",
  description:
    "Así diseñamos la web de Casa Protegida en Uruguay: redes por tipo de espacio, galería de instalaciones y un recorrido claro para pedir presupuesto por WhatsApp.",
  path,
});

const decisions = [
  {
    title: "Encontrar la red según el espacio",
    text: "Organizamos los servicios por espacio: balcones, ventanas, terrazas, patios y escaleras. Así, una familia puede encontrar su caso sin conocer de antemano los tipos de redes.",
  },
  {
    title: "Mostrar instalaciones reales",
    text: "La galería permite ver cómo quedan las redes en distintos espacios. Desde la portada se puede ir directo a los trabajos sin recorrer toda la página.",
  },
  {
    title: "Explicar qué enviar para cotizar",
    text: "La web explica qué datos preparar para el presupuesto, como el espacio que querés proteger y sus medidas. Después podés escribir por WhatsApp desde la misma página.",
  },
] as const;

const screenshots = [
  {
    src: "/images/projects/casa-protegida-inicio.webp",
    alt: "Portada de Casa Protegida con información sobre las redes y un acceso directo al presupuesto",
    caption:
      "La portada explica el servicio y ofrece dos caminos: pedir presupuesto o ver trabajos.",
  },
  {
    src: "/images/projects/casa-protegida-galeria.webp",
    alt: "Sección de trabajos de Casa Protegida con fotos de instalaciones de redes de protección",
    caption:
      "La galería muestra cómo quedan las redes en instalaciones reales.",
  },
] as const;

export default function CasaProtegidaProjectPage() {
  return (
    <div className="page-theme page-theme-home">
      <BreadcrumbJsonLd
        items={[
          { name: "Inicio", path: "/" },
          { name: "Nuestros proyectos", path: "/proyectos" },
          { name: "Casa Protegida", path },
        ]}
      />
      <Section className="pb-8 pt-16 sm:pt-24 lg:pb-12 lg:pt-32">
        <nav aria-label="Proyectos" className="mb-4">
          <Link href="/proyectos" className={textLink}>
            Volver a Proyectos
          </Link>
        </nav>
        <SectionHeader
          eyebrow="Caso real · Diseño web"
          title="Cómo hicimos la web de Casa Protegida"
          text="Una landing para una empresa uruguaya que instala redes de protección para niños y mascotas. Reúne los servicios, fotos de trabajos y el acceso a presupuestos por WhatsApp en un solo lugar."
          heading="h1"
        />
        <div className="flex flex-wrap items-center gap-x-6">
          <a
            href={clientUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={textLink}
          >
            Ver la web de Casa Protegida{" "}
            <span aria-hidden="true" className="ml-1">
              ↗
            </span>
          </a>
          <Link href="/diseno-web-uruguay" className={textLink}>
            Ver diseño web para empresas
          </Link>
        </div>
      </Section>
      <Section className="py-10 lg:py-14">
        <SectionHeader
          eyebrow="El desafío"
          title="Explicar el servicio antes de pedir presupuesto"
          text="Una persona que busca una red necesita saber si sirve para su espacio, ver cómo queda instalada y entender qué datos mandar para cotizar. La web ordena esas decisiones para que pueda hacerlo desde el celular."
        />
        <ul className="grid gap-4 md:grid-cols-3">
          {decisions.map(({ title, text }) => (
            <li
              key={title}
              className="rounded-2xl border border-white/10 bg-ink-900/70 p-5 sm:p-6"
            >
              <h3 className="font-heading text-xl font-semibold text-white">
                {title}
              </h3>
              <p className="mt-3 text-sm leading-6 text-zinc-300">{text}</p>
            </li>
          ))}
        </ul>
      </Section>
      <Section className="py-10 lg:py-14">
        <SectionHeader
          eyebrow="La solución"
          title="Así quedó el sitio"
          text="La portada, la galería, las preguntas frecuentes y el canal de contacto están en la misma página. El menú permite ir directo a cada sección."
        />
        <div className="grid gap-6 lg:grid-cols-2">
          {screenshots.map(({ src, alt, caption }) => (
            <figure
              key={src}
              className="overflow-hidden rounded-2xl border border-white/10 bg-ink-900/70"
            >
              <Image
                src={src}
                alt={alt}
                width={1280}
                height={900}
                sizes="(min-width: 1280px) 560px, (min-width: 1024px) 48vw, 100vw"
                className="h-auto w-full"
              />
              <figcaption className="p-4 text-sm leading-6 text-zinc-300">
                {caption}
              </figcaption>
            </figure>
          ))}
        </div>
      </Section>
      <Section className="py-10 lg:py-14">
        <div className="rounded-3xl border border-neon-mint/25 bg-ink-900/70 p-5 sm:p-8">
          <h2 className="font-heading text-2xl font-semibold text-white sm:text-3xl">
            ¿Tu empresa ofrece servicios y recibe consultas por WhatsApp?
          </h2>
          <p className="mt-4 max-w-2xl leading-7 text-zinc-300">
            Podemos ayudarte a ordenar tu oferta en una web que muestre tus
            trabajos y explique cómo pedir presupuesto.
          </p>
          <div className="mt-3 flex flex-wrap gap-x-6">
            <Link href="/contacto" className={textLink}>
              Contanos qué necesitás
            </Link>
            <Link href="/servicios#starter" className={textLink}>
              Conocé el plan Starter
            </Link>
          </div>
        </div>
      </Section>
    </div>
  );
}
