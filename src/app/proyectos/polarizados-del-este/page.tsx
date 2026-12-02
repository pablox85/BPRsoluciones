import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BreadcrumbJsonLd } from "@/components/seo/BreadcrumbJsonLd";
import { Section, SectionHeader } from "@/components/ui/Section";
import { buildMetadata } from "@/lib/seo/metadata";

const path = "/proyectos/polarizados-del-este";
const clientUrl =
  "https://www.polarizadosdeleste.com/?utm_source=BprSoluciones";
const textLink =
  "inline-flex min-h-11 items-center rounded-sm text-sm font-semibold text-neon-mint underline underline-offset-4 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neon-mint";

export const metadata: Metadata = buildMetadata({
  title: "Polarizados del Este: diseño web y galería de trabajos",
  description:
    "Cómo BPR organizó los servicios de Polarizados del Este en una web con páginas por rubro, galería de trabajos y acceso al asesoramiento.",
  path,
});

const decisions = [
  {
    title: "Páginas por servicio",
    text: "Separamos la propuesta en vehículos, car detailing y soluciones para hogares, oficinas y comercios. Cada rubro tiene su propia página para explicar qué se ofrece y a quién va dirigido.",
  },
  {
    title: "Trabajos para comparar",
    text: "Conectamos cada rubro con fotos de trabajos y dejamos la galería a mano desde el menú. Así, quien está evaluando un servicio puede ver ejemplos antes de consultar.",
  },
  {
    title: "Un camino hacia el asesoramiento",
    text: "La portada identifica Ciudad de la Costa y Canelones y ofrece accesos a los servicios, los trabajos y el asesoramiento. Cada visitante puede elegir por dónde seguir según lo que ya sabe.",
  },
];

const screenshots = [
  {
    src: "/images/screenpde02.png",
    width: 1273,
    height: 977,
    alt: "Portada de Polarizados del Este con tres tarjetas de servicios",
    caption:
      "Vehículos, detailing y soluciones para espacios tienen accesos separados.",
  },
  {
    src: "/images/screenpde03.png",
    width: 1607,
    height: 1098,
    alt: "Galería de Polarizados del Este con ejemplos de cartelería y polarizados",
    caption:
      "La galería permite ver trabajos de distintos rubros en un mismo lugar.",
  },
];

export default function PolarizadosDelEsteProjectPage() {
  return (
    <div className="page-theme page-theme-home">
      <BreadcrumbJsonLd
        items={[
          { name: "Inicio", path: "/" },
          { name: "Nuestros proyectos", path: "/proyectos" },
          { name: "Polarizados del Este", path },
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
          title="Cómo hicimos la web de Polarizados del Este"
          text="Un sitio para un negocio de Ciudad de la Costa que ofrece polarizados, car detailing y soluciones para vidrios y cartelería. Organizamos la oferta en páginas por rubro, con una galería para ver trabajos antes de pedir asesoramiento."
          heading="h1"
        />
        <div className="flex flex-wrap items-center gap-x-6">
          <a
            href={clientUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={textLink}
          >
            Ver la web de Polarizados del Este{" "}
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
          title="Ordenar una oferta que va más allá del auto"
          text="Quien busca polarizar un vehículo necesita información distinta de quien busca control solar para una oficina. El sitio les da recorridos separados sin obligarlos a explorar toda la oferta."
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
          text="La portada orienta por tipo de servicio y la galería muestra el trabajo que hay detrás de cada rubro."
        />
        <div className="grid gap-6 lg:grid-cols-2">
          {screenshots.map(({ src, width, height, alt, caption }) => (
            <figure
              key={src}
              className="overflow-hidden rounded-2xl border border-white/10 bg-ink-900/70"
            >
              <Image
                src={src}
                alt={alt}
                width={width}
                height={height}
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
            ¿Tu empresa ofrece varios servicios?
          </h2>
          <p className="mt-4 max-w-2xl leading-7 text-zinc-300">
            Podemos ayudarte a ordenar la oferta para que tus clientes
            encuentren lo que necesitan y sepan cómo consultarte.
          </p>
          <div className="mt-3 flex flex-wrap gap-x-6">
            <Link href="/contacto" className={textLink}>
              Contanos qué necesitás
            </Link>
            <Link href="/servicios" className={textLink}>
              Ver planes de páginas web
            </Link>
          </div>
        </div>
      </Section>
    </div>
  );
}
