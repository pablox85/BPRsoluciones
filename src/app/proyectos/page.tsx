import type { Metadata } from "next";
import Link from "next/link";
import { BreadcrumbJsonLd } from "@/components/seo/BreadcrumbJsonLd";
import { CTASection } from "@/components/sections/CTASection";
import { ProjectCards } from "@/components/ui/ProjectCards";
import { Section } from "@/components/ui/Section";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildMetadata({
  title: "Proyectos de diseño web y soluciones digitales",
  path: "/proyectos",
  description:
    "Explorá los casos de Casa Protegida y Polarizados del Este, y conocé qué podemos hacer en diseño web, automatización y software a medida.",
});

const projects = [
  {
    category: "Desarrollo web - proyectos",
    title: "Sitios pensados para recibir consultas",
    description:
      "Diseñamos páginas claras, rápidas y preparadas para que cada visita encuentre el próximo paso.",
    backTitle: "Webs con un camino claro al contacto.",
    highlightBackDescription: true,
    backDescriptionNoWrapDesktop: true,
    backDescription: "Empresas que contrataron nuestros servicios.",
    caseStudies: [
      {
        href: "/proyectos/casa-protegida",
        label: "Caso Casa Protegida",
        image: "/images/projects/casa-protegida-inicio.webp",
        outcome: "Galería y presupuesto por WhatsApp.",
      },
      {
        href: "/proyectos/polarizados-del-este",
        label: "Caso Polarizados del Este",
        image: "/images/screenpde02.png",
        outcome: "Servicios por rubro y galería de trabajos.",
      },
    ],
    companyLinks: [
      {
        href: "https://www.polarizadosdeleste.com/?utm_source=BprSoluciones",
        linkLabel: "Polarizados del Este",
        previewImages: [
          "/images/screenpde01.png",
          "/images/screenpde02.png",
          "/images/screenpde03.png",
        ],
      },
      {
        href: "https://www.casaprotegida.uy/?utm_source=BprSoluciones",
        linkLabel: "Casa Protegida",
      },
    ],
    accent: "from-neon-mint/25 via-ink-850 to-ink-950",
  },
  {
    category: "Automatización",
    title: "Procesos más simples para tu equipo",
    description: "Conectamos herramientas y automatizamos tareas repetitivas.",
    backTitle: "Menos tareas repetitivas, más tiempo para crecer.",
    backDescription: "Somos partners de",
    backDescription2:
      "Automatizá la atención al cliente, optimizá procesos y generá más oportunidades de venta con inteligencia artificial.",
    highlightBackDescription2: true,
    href: "https://meigahub.com/?utm_source=BprSoluciones",
    linkLabel: "MeigaHub.com",
    linkInline: true,
    accent: "from-neon-cyan/25 via-ink-850 to-ink-950",
  },
  {
    category: "Soluciones a medida",
    title: "Una solución adaptada a tu negocio",
    description:
      "Construimos experiencias digitales flexibles cuando tu proyecto necesita algo más que una web estándar.",
    backTitle: "Tecnología que se adapta a tu forma de trabajar.",
    highlightBackDescription: true,
    backDescription:
      "Diseñamos software a medida para resolver necesidades concretas y acompañar la evolución de tu negocio.",
    backDescription2: "",
    accent: "from-violet-400/20 via-ink-850 to-ink-950",
  },
];

export default function ProjectsPage() {
  return (
    <div className="page-theme page-theme-home">
      <BreadcrumbJsonLd
        items={[
          { name: "Inicio", path: "/" },
          { name: "Nuestros proyectos", path: "/proyectos" },
        ]}
      />
      <Section className="pb-8 pt-16 sm:pt-24 lg:pb-12 lg:pt-32">
        <header className="grid gap-8 border-b border-white/10 pb-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:items-end">
          <div>
            <p className="mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-neon-mint">
              Portafolio de BPR
            </p>
            <h1 className="max-w-3xl font-heading text-4xl font-semibold leading-[1.02] tracking-tight text-white sm:text-6xl lg:text-7xl">
              Proyectos web para negocios reales
            </h1>
          </div>
          <div>
            <p className="max-w-prose text-base leading-7 text-zinc-300">
              Mirá cómo resolvimos dos necesidades concretas en Casa Protegida y Polarizados del Este. También podés explorar nuestras soluciones de automatización y desarrollo a medida.
            </p>
            <div className="mt-5 flex flex-wrap gap-4 text-sm font-semibold">
              <a href="#proyectos" className="rounded-sm text-neon-mint underline underline-offset-4 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neon-mint">
                Ver trabajos y soluciones
              </a>
              <Link href="/contacto" className="rounded-sm text-zinc-200 underline underline-offset-4 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neon-mint">
                Pedir presupuesto
              </Link>
            </div>
          </div>
        </header>
      </Section>
      <Section className="pt-8 lg:pt-12">
        <div id="proyectos" className="section-fade-target scroll-mt-24">
          <ProjectCards projects={projects} />
        </div>
        <div className="mt-10">
          <Link
            href="/contacto"
            className="text-neon-mint underline underline-offset-4 hover:text-white"
          >
            Hablemos de tu próximo proyecto
          </Link>
        </div>
      </Section>
      <CTASection />
    </div>
  );
}
