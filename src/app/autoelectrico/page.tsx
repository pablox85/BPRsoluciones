import type { Metadata } from "next";
import { BreadcrumbJsonLd } from "@/components/seo/BreadcrumbJsonLd";
import { buildMetadata } from "@/lib/seo/metadata";
import { ChargeCalculator } from "./ChargeCalculator";

export const metadata: Metadata = buildMetadata({
  title: "Calculadora de carga de autos eléctricos UTE 2027",
  path: "/autoelectrico",
  description:
    "Calculá cuánto cuesta cargar un auto eléctrico en la red rápida de UTE en Uruguay. Incluye consumo en kWh, cargo base y bonificaciones para particulares, taxis, Uber y Cabify.",
});

export default function AutoElectricoPage() {
  return (
    <>
      <BreadcrumbJsonLd items={[{ name: "Inicio", path: "/" }, { name: "Calculadora de carga eléctrica", path: "/autoelectrico" }]} />
      <ChargeCalculator />
    </>
  );
}
