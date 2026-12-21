import Link from "next/link";
import { HeroProjectCarousel } from "@/components/sections/HeroProjectCarousel";
import { FaWhatsapp } from "react-icons/fa6";
import { ButtonLink } from "@/components/ui/Buttons";
import { siteConfig } from "@/config/site";

const secondaryLink =
  "inline-flex min-h-12 items-center gap-2 text-sm font-semibold text-zinc-200 underline decoration-white/25 underline-offset-4 hover:text-white hover:decoration-neon-mint focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neon-mint motion-safe:transition-colors";

export function HeroSection() {
  return (
    <section className="overflow-x-clip px-4 pb-10 pt-10 sm:px-6 sm:pb-14 sm:pt-16 lg:px-8 lg:pb-20 lg:pt-24">
      <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[1fr_0.95fr] lg:gap-14">
        <div className="min-w-0">
          <p className="eyebrow mb-5 flex items-center gap-3">
            <span className="h-px w-7 bg-neon-mint" aria-hidden="true" />
            Estudio digital · Uruguay
          </p>
          <h1 className="max-w-xl text-balance font-heading text-[clamp(2.5rem,6vw,4.65rem)] font-semibold leading-[1.03] tracking-[-0.055em] text-white">
            Páginas web para empresas en Uruguay
          </h1>
          <p className="mt-5 max-w-[36rem] text-pretty text-base leading-7 text-zinc-300 sm:text-lg">
            Creamos páginas para mostrar lo que hacés, respaldar tu trabajo con
            ejemplos y facilitar que tus clientes te pidan un presupuesto.
          </p>
          <div data-hero-cta className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2">
            <ButtonLink href={siteConfig.whatsappUrl} className="min-h-12 gap-2 motion-reduce:transition-none motion-reduce:transform-none" aria-label="Pedir presupuesto por WhatsApp">
              <FaWhatsapp className="size-4" aria-hidden="true" />
              Pedir presupuesto
            </ButtonLink>
            <Link href="/servicios" className={secondaryLink}>
              Ver planes web
            </Link>
          </div>
          <p className="mt-5 max-w-xl text-sm leading-6 text-zinc-400">
            Plan inicial desde USD 150. Si necesitás conectar herramientas o
            automatizar tareas, conocé nuestro{" "}
            <Link
              href="/desarrollo-web-uruguay"
              className="rounded-sm text-zinc-200 underline decoration-white/30 underline-offset-4 hover:text-neon-mint focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neon-mint"
            >
              desarrollo web a medida
            </Link>
            .
          </p>
        </div>

        <HeroProjectCarousel />
      </div>
    </section>
  );
}
