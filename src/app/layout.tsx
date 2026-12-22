import type { Metadata, Viewport } from "next";
import { Manrope, Space_Grotesk } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { AnalyticsScripts } from "@/components/analytics/AnalyticsScripts";
import { MotionPreload } from "@/components/animations/MotionPreload";
import { PageContent } from "@/components/animations/PageContent";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { DiagnosticProvider } from "@/components/seo/DiagnosticProvider";
import { FloatingSeoDiagnostic } from "@/components/ui/FloatingSeoDiagnostic";
import { FloatingWhatsApp } from "@/components/ui/FloatingWhatsApp";
import { SEOJsonLd } from "@/components/seo/SEOJsonLd";
import { buildMetadata } from "@/lib/seo/metadata";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

export const metadata: Metadata = buildMetadata();

export const viewport: Viewport = {
  themeColor: "#080e12", // Matches --page-bg in globals.css.
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="dark motion-ready" data-scroll-behavior="smooth">
      <body
        className={`${manrope.variable} ${spaceGrotesk.variable} antialiased`}
      >
        <DiagnosticProvider>
          <div className="site-shell">
            <Header showDiagnostic={process.env.VERCEL_ENV !== "production"} />
            <PageContent>{children}</PageContent>
            <Footer />
          </div>
          {process.env.VERCEL_ENV !== "production" && <FloatingSeoDiagnostic />}
        </DiagnosticProvider>
        <FloatingWhatsApp />
        <MotionPreload />
        <ScrollReveal />
        <SEOJsonLd />
        <AnalyticsScripts />
        <Analytics />
      </body>
    </html>
  );
}
