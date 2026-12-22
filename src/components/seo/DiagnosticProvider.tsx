"use client";

import { createContext, useContext, useRef, useState, type ReactNode } from "react";
import posthog from "posthog-js";
import type { SeoDiagnosis } from "@/lib/seo/diagnostic";

export function trackDiagnostic(event: "seo_diagnostic_started" | "seo_diagnostic_result" | "seo_diagnostic_review_clicked", path: "with_site" | "without_site") {
  if (process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN && process.env.NEXT_PUBLIC_POSTHOG_HOST) {
    posthog.capture(event, { placement: "seo_diagnostic", diagnosis_path: path });
  }
}

function useDiagnosticState() {
  const [url, setUrl] = useState("");
  const [email, setEmail] = useState("");
  const [leadNotice, setLeadNotice] = useState("");
  const [result, setResult] = useState<SeoDiagnosis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const busy = useRef(false);
  const generation = useRef(0);

  function clearResult() {
    generation.current++;
    setResult(null);
    setLeadNotice("");
    setError("");
  }

  function changeUrl(next: string) {
    if (busy.current) return;
    if (next.trim() !== url.trim()) clearResult();
    setUrl(next);
  }

  function changeEmail(next: string) {
    if (busy.current) return;
    setEmail(next);
  }

  async function diagnose(): Promise<boolean> {
    const contactEmail = email.trim();
    if (busy.current || result || !url.trim() || !contactEmail) return false;
    busy.current = true;
    const scan = ++generation.current;
    setLoading(true);
    setError("");
    setLeadNotice("");
    trackDiagnostic("seo_diagnostic_started", "with_site");
    try {
      const response = await fetch("/api/diagnostico-seo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, email: contactEmail }),
        signal: AbortSignal.timeout(12_000),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(typeof data.error === "string" ? data.error : "No pudimos revisar esa página.");
        return false;
      }
      const diagnosis = data as SeoDiagnosis;
      setResult(diagnosis);
      trackDiagnostic("seo_diagnostic_result", "with_site");

      // Keep the result and notification in the shared layout across navigation.
      // Do not put the email or report in a URL, cookies, or browser storage.
      void fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source: "seo_diagnostic", email: contactEmail, reviewedHost: diagnosis.host, diagnosis }),
        keepalive: true,
      }).then((delivery) => {
        if (!delivery.ok) throw new Error("Contact notification not accepted");
      }).catch(() => {
        if (generation.current === scan) {
          setLeadNotice("El diagnóstico está listo, pero no pudimos avisarle a BPR por correo. Si querés seguimiento, escribinos por WhatsApp.");
        }
      });
      return true;
    } catch {
      setError("No pudimos revisar la página ahora. Volvé a intentar en unos minutos.");
      return false;
    } finally {
      busy.current = false;
      setLoading(false);
    }
  }

  return { url, email, leadNotice, result, loading, error, changeUrl, changeEmail, clearResult, diagnose };
}

const DiagnosticContext = createContext<ReturnType<typeof useDiagnosticState> | null>(null);

export function DiagnosticProvider({ children }: { children: ReactNode }) {
  const value = useDiagnosticState();
  return <DiagnosticContext.Provider value={value}>{children}</DiagnosticContext.Provider>;
}

export function useDiagnostic() {
  const state = useContext(DiagnosticContext);
  if (!state) throw new Error("DiagnosticProvider missing");
  return state;
}
