import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Section } from "@/components/ui/Section";
import { FaqJsonLd } from "@/components/seo/FaqJsonLd";
import { CTASection } from "@/components/sections/CTASection";
import { DifferentiatorsSection } from "@/components/sections/DifferentiatorsSection";
import { FaqSection } from "@/components/sections/FaqSection";
import { HeroSection } from "@/components/sections/HeroSection";
import { ProcessSection } from "@/components/sections/ProcessSection";
import { SeoDiagnostic } from "@/components/sections/SeoDiagnostic";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { TrustBar } from "@/components/sections/TrustBar";
import { siteConfig } from "@/config/site";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildMetadata({
  title: "Páginas web en Uruguay para empresas",
  path: "/",
  description:
    "Páginas web en Uruguay para empresas que buscan generar consultas. Desarrollo web, automatizaciones con IA y software a medida para hacer crecer tu negocio.",
});

export default function HomePage() {
  return (
    <div className="page-theme page-theme-home">
      <FaqJsonLd page="home" />
      <HeroSection />
      <ServicesSection showDetailsLinks />
      <TrustBar />
      {process.env.VERCEL_ENV !== "production" && (
        <SeoDiagnostic whatsappUrl={siteConfig.whatsappUrl} />
      )}
      <DifferentiatorsSection />
      <ProcessSection />
      <Section className="pt-0">
        <div className="grid min-w-0 gap-5 rounded-3xl border border-neon-mint/20 bg-ink-900/70 p-5 sm:p-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
          <div className="min-w-0">
            <p className="eyebrow mb-3">Sobre BPR</p>
            <h2 className="font-heading text-2xl font-semibold text-white sm:text-3xl">Tu proyecto, con trato directo</h2>
            <p className="mt-3 max-w-2xl text-base leading-7 text-zinc-300">Soy Pablo Pérez, responsable de BPR Soluciones. Conocé cómo trabajo, qué priorizo al crear una web y los proyectos que ya están en producción.</p>
          </div>
          <Link href="/sobre-bpr" className="inline-flex min-h-11 min-w-0 items-center justify-center gap-2 rounded-xl border border-neon-mint/35 px-4 py-3 text-center text-sm font-semibold text-neon-mint hover:bg-neon-mint/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neon-mint">
            Conocé BPR <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
          </Link>
        </div>
      </Section>
      <FaqSection page="home" />
      <CTASection />
    </div>
  );
}
