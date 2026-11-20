"use client";

import { useEffect, useRef, useState } from "react";
import { services, siteConfig } from "@/config/site";
import { Section, SectionHeader } from "@/components/ui/Section";
import { ServiceCard } from "@/components/ui/ServiceCard";

const serviceDetailIds: Record<string, string> = {
  Starter: "starter",
  Business: "business",
  Premium: "premium",
  "A medida": "soluciones-a-medida",
};

const homeServiceIds: Record<string, string> = {
  Starter: "starter",
  Business: "business",
  Premium: "premium",
  "A medida": "a-medida",
};

type ServicesSectionProps = {
  showDetailsLinks?: boolean;
};

const getWhatsAppInquiryUrl = (serviceName: string) => {
  const url = new URL(siteConfig.whatsappUrl);
  url.searchParams.set(
    "text",
    `Hola, quiero consultar por el plan ${serviceName}.`,
  );

  return url.toString();
};

export function ServicesSection({
  showDetailsLinks = false,
}: ServicesSectionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [animationSettled, setAnimationSettled] = useState(false);
  const gridRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const grid = gridRef.current;
    let frameId = 0;

    if (!grid || revealed) {
      return;
    }

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (prefersReducedMotion) {
      frameId = window.requestAnimationFrame(() => setRevealed(true));
      return () => window.cancelAnimationFrame(frameId);
    }

    const revealIfVisible = () => {
      const { bottom, top } = grid.getBoundingClientRect();

      if (top < window.innerHeight * 0.92 && bottom > 0) {
        setRevealed(true);
        observer.disconnect();
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting || entry.intersectionRatio > 0) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -8% 0px",
      },
    );

    observer.observe(grid);
    revealIfVisible();
    window.addEventListener("scroll", revealIfVisible, { passive: true });
    window.addEventListener("resize", revealIfVisible);

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", revealIfVisible);
      window.removeEventListener("resize", revealIfVisible);
    };
  }, [revealed]);

  useEffect(() => {
    if (!revealed) {
      return;
    }

    const timeoutId = window.setTimeout(() => setAnimationSettled(true), 900);

    return () => window.clearTimeout(timeoutId);
  }, [revealed]);

  useEffect(() => {
    const planId = new URLSearchParams(window.location.search).get("plan");
    const index = services.findIndex(
      (service) => homeServiceIds[service.name] === planId,
    );

    if (index < 0) return;

    const frameId = window.requestAnimationFrame(() => setOpenIndex(index));

    return () => window.cancelAnimationFrame(frameId);
  }, []);

  useEffect(() => {
    const closeOnOutsidePointer = (event: PointerEvent) => {
      const target = event.target;

      if (
        !(target instanceof Element) ||
        !target.closest("[data-dropdown-card]")
      ) {
        setOpenIndex(null);
      }
    };

    document.addEventListener("pointerdown", closeOnOutsidePointer);

    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePointer);
    };
  }, []);

  return (
    <Section>
      <SectionHeader
        eyebrow="Servicios"
        title="Paquetes claros para crecer con infraestructura digital"
        text="Desde una landing rápida optimizada para Google, hasta una plataforma completa con automatizaciones y mediciones."
      />
      <div
        ref={gridRef}
        className="grid items-start gap-4 md:grid-cols-2 xl:grid-cols-4"
      >
        {services.map((service, index) => (
          <ServiceCard
            key={service.name}
            id={`plan-${homeServiceIds[service.name]}`}
            {...service}
            index={index}
            isOpen={openIndex === index}
            isRevealed={revealed}
            animationSettled={animationSettled}
            onToggle={() =>
              setOpenIndex((current) => (current === index ? null : index))
            }
            inquiryHref={getWhatsAppInquiryUrl(service.name)}
            detailsHref={
              showDetailsLinks
                ? `/servicios?plan=${serviceDetailIds[service.name]}#${serviceDetailIds[service.name]}`
                : undefined
            }
            featured={service.name === "Business"}
          />
        ))}
      </div>
    </Section>
  );
}
