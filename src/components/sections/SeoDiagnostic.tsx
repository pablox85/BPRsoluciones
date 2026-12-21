"use client";

import { useState, type FormEvent } from "react";
import posthog from "posthog-js";
import { ArrowUpRight, Award, SearchCheck } from "lucide-react";
import portfolio from "@/config/seo-portfolio.json";
import { findPortfolioProject } from "@/lib/seo/diagnostic-portfolio";
import type { SeoDiagnosis } from "@/lib/seo/diagnostic";
import { scoreSeo } from "@/lib/seo/diagnostic-score";

const inputClass = "min-h-11 w-full min-w-0 rounded-xl border border-white/20 bg-black/25 px-3 text-base text-white";
const buttonClass = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-neon-mint px-4 py-2 text-center text-sm font-bold text-ink-950 transition hover:bg-white disabled:opacity-60";
const linkClass = "min-h-11 rounded-xl px-3 py-2 text-sm font-semibold text-zinc-200 underline underline-offset-4 hover:text-neon-mint";

function track(event: "seo_diagnostic_started" | "seo_diagnostic_result" | "seo_diagnostic_review_clicked", path: "with_site" | "without_site") {
  if (process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN && process.env.NEXT_PUBLIC_POSTHOG_HOST) {
    posthog.capture(event, { placement: "seo_diagnostic", diagnosis_path: path });
  }
}

function ResultCheck({ label, score, status, detail, value }: {
  label: string; score: number; status: string; detail: string; value?: string | null;
}) {
  return (
    <li className="min-w-0 rounded-xl border border-white/10 bg-white/[0.035] p-3 sm:p-4">
      <div className="flex min-w-0 flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h4 className="font-semibold text-white">{label}</h4>
          <p className="mt-1 text-xs font-bold text-zinc-300">{status}</p>
        </div>
        <p aria-label={`${score} de 10`} className={`shrink-0 rounded-lg px-2 py-1 text-sm font-bold tabular-nums ${score >= 8 ? "bg-neon-mint/15 text-neon-mint" : "bg-amber-200/10 text-amber-100"}`}>
          {score}/10
        </p>
      </div>
      {value && <p className="mt-2 text-sm text-zinc-200 [overflow-wrap:anywhere]" data-clarity-mask="true">{value}</p>}
      <p className="mt-2 text-sm text-zinc-300">{detail}</p>
    </li>
  );
}

export function SeoDiagnostic({ whatsappUrl }: { whatsappUrl: string }) {
  const [url, setUrl] = useState("");
  const [result, setResult] = useState<SeoDiagnosis | null>(null);
  const [noSite, setNoSite] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [business, setBusiness] = useState("");
  const [goal, setGoal] = useState("");
  const [reviewedUrl, setReviewedUrl] = useState("");
  const assessment = result ? scoreSeo(result) : null;
  const project = !loading && (result || error) ? findPortfolioProject(result?.host ?? reviewedUrl, portfolio) : null;

  async function diagnose(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading || !url.trim()) return;
    setLoading(true);
    setReviewedUrl(url);
    setResult(null);
    setError("");
    track("seo_diagnostic_started", "with_site");
    try {
      const response = await fetch("/api/diagnostico-seo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
        signal: AbortSignal.timeout(12_000),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(typeof data.error === "string" ? data.error : "No pudimos revisar esa página.");
        return;
      }
      setResult(data as SeoDiagnosis);
      track("seo_diagnostic_result", "with_site");
    } catch {
      setError("No pudimos revisar la página ahora. Volvé a intentar en unos minutos.");
    } finally {
      setLoading(false);
    }
  }

  function openReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = new URL(whatsappUrl);
    next.searchParams.set("text", [
      "Hola, hice el diagnóstico SEO de BPR y quiero una revisión.",
      name.trim() ? `Nombre: ${name.trim()}` : "",
      business.trim() ? `Negocio: ${business.trim()}` : "",
      goal.trim() ? `Quiero mejorar: ${goal.trim()}` : "",
      noSite ? "Todavía no tengo web propia." : result ? `Sitio revisado: ${result.host}` : "",
      result && assessment ? `Nota preliminar: ${assessment.score}/10. Señal de indexación: ${assessment.indexation.score}/10; título: ${assessment.title.score}/10; descripción: ${assessment.description.score}/10.` : "",
    ].filter(Boolean).join("\n"));
    track("seo_diagnostic_review_clicked", noSite ? "without_site" : "with_site");
    window.open(next.href, "_blank", "noopener,noreferrer");
  }

  return (
    <section id="diagnostico-seo" aria-labelledby="seo-diagnosis-title" data-clarity-mask="true"
      className="ph-no-capture ph-mask mx-auto my-12 w-full max-w-6xl scroll-mt-40 px-3 sm:my-16 sm:px-6">
      <div className="min-w-0 rounded-2xl border border-neon-mint/20 bg-[#102023] p-4 sm:p-8">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-neon-mint">
          <SearchCheck aria-hidden="true" className="size-5 shrink-0" /> Diagnóstico SEO gratis
        </div>
        <h2 id="seo-diagnosis-title" className="mt-3 text-2xl font-bold text-white sm:text-4xl">
          ¿Tu web está preparada para aparecer en Google?
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-300 sm:text-base">
          Revisá el título, la descripción y las señales de indexación de una página pública. El resultado aparece acá, sin dejar tus datos.
        </p>

        {!noSite ? (
          <form onSubmit={diagnose} className="mt-5 grid min-w-0 gap-2" aria-busy={loading}>
            <label htmlFor="diagnostic-url" className="text-sm font-semibold text-white">Dirección pública de tu web</label>
            <div className="grid min-w-0 gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
              <input id="diagnostic-url" type="text" inputMode="url" autoComplete="off" autoCapitalize="none" spellCheck={false} required maxLength={1000}
                value={url} readOnly={loading} onChange={(event) => setUrl(event.target.value)}
                placeholder="ejemplo.uy" aria-describedby="diagnostic-url-help" className={inputClass} />
              <button type="submit" disabled={loading} className={buttonClass}>{loading ? "Revisando…" : "Revisar mi web"}</button>
            </div>
            <p id="diagnostic-url-help" className="text-xs text-zinc-400">Usá una página HTTPS sin iniciar sesión. No pegues enlaces privados.</p>
            {portfolio.length > 0 && (
              <div className="flex min-w-0 flex-wrap items-center gap-2 py-1">
                <span className="text-xs text-zinc-300">Probá con un proyecto de BPR:</span>
                {portfolio.map(({ name, domain }) => (
                  <button type="button" key={domain} disabled={loading}
                    onClick={() => { setUrl(`https://${domain}`); setResult(null); setError(""); }}
                    className="min-h-10 min-w-0 rounded-lg border border-white/15 px-2.5 py-1 text-left text-xs font-semibold text-zinc-100 hover:border-neon-mint [overflow-wrap:anywhere]">
                    {name}
                  </button>
                ))}
              </div>
            )}
            <button type="button" disabled={loading} className={`justify-self-start ${linkClass}`}
              onClick={() => { setNoSite(true); setError(""); setResult(null); track("seo_diagnostic_started", "without_site"); track("seo_diagnostic_result", "without_site"); }}>
              Todavía no tengo web
            </button>
          </form>
        ) : (
          <div className="mt-5">
            <h3 className="text-lg font-semibold text-white">Empezá por el servicio que más te piden</h3>
            <p className="mt-2 text-sm text-zinc-300">Mostrá ejemplos reales y explicá qué tiene que mandarte la gente para pedir presupuesto. Si hoy consultan por Instagram, podés seguir usándolo y sumar una página que ordene esa información.</p>
            <button type="button" className={`mt-2 ${linkClass}`} onClick={() => setNoSite(false)}>Quiero revisar una web</button>
          </div>
        )}

        {loading && <p role="status" className="mt-2 text-sm text-zinc-300">Buscando los datos de la página…</p>}
        {error && <p role="alert" className="mt-3 rounded-lg border border-amber-200/30 p-3 text-sm text-amber-100">{error}</p>}

        {project && (
          <aside className="mt-5 flex min-w-0 flex-wrap items-start gap-3 rounded-xl border border-neon-mint/40 bg-neon-mint/10 p-4" aria-label="Distinción del portafolio BPR">
            <Award aria-hidden="true" className="size-6 shrink-0 text-neon-mint" />
            <div className="min-w-0 flex-1 basis-44">
              <p className="text-xs font-bold uppercase tracking-wider text-neon-mint">Distinción de portafolio BPR</p>
              <p className="mt-1 font-semibold text-white [overflow-wrap:anywhere]">{project.name}</p>
              <p className="mt-1 text-xs text-zinc-300">Valoración editorial asignada por BPR a sus proyectos. No es la nota del chequeo SEO automático.</p>
            </div>
            <p className="shrink-0 text-2xl font-bold tabular-nums text-neon-mint">10/10</p>
          </aside>
        )}
        {result && assessment && (
          <div className="mt-5 min-w-0" aria-live="polite">
            <h3 className="text-lg font-semibold text-white [overflow-wrap:anywhere]">Resultado para {result.host}</h3>
            <div className="mt-3 flex min-w-0 flex-wrap items-center gap-3 rounded-xl border border-neon-mint/30 bg-black/20 p-3 sm:p-4">
              <p className="text-3xl font-bold tabular-nums text-neon-mint">{assessment.score}<span className="text-xl">/10</span></p>
              <div className="min-w-0 flex-1 basis-44">
                <p className="text-sm font-semibold text-white">Puntuación SEO inicial</p>
                <p className="mt-1 text-xs text-zinc-300">Tope de la nota general: 8/10. Cada chequeo tiene su propia nota; la general no es un promedio.</p>
              </div>
            </div>
            <ul className="mt-3 grid min-w-0 gap-2 lg:grid-cols-3">
              <ResultCheck label="Señal de indexación" {...assessment.indexation} />
              <ResultCheck label="Título SEO" {...assessment.title} value={result.title} />
              <ResultCheck label="Descripción SEO" {...assessment.description} value={result.description} />
            </ul>
            {assessment.priority
              ? <p className="mt-3 text-sm text-zinc-200"><strong>Qué corregir primero:</strong> {assessment.priority}</p>
              : <p className="mt-3 text-sm text-zinc-200">No detectamos problemas en estos tres chequeos. Eso no equivale a una auditoría completa.</p>}
            <p className="mt-1 text-xs leading-relaxed text-zinc-400">Solo revisamos el HTML inicial y la respuesta de una página. No comprobamos el rastreo, la indexación real ni la posición en Google.</p>
          </div>
        )}

        {(result || noSite || error) && (
          <form onSubmit={openReview} className="mt-5 grid min-w-0 gap-3 border-t border-white/10 pt-4">
            <h3 className="font-semibold text-white">¿Querés que BPR lo mire con vos?</h3>
            <div className="grid min-w-0 gap-3 sm:grid-cols-2">
              <label className="grid min-w-0 gap-1 text-sm text-zinc-200">Tu nombre (opcional)
                <input className={inputClass} maxLength={80} autoComplete="given-name" value={name} onChange={(event) => setName(event.target.value)} />
              </label>
              <label className="grid min-w-0 gap-1 text-sm text-zinc-200">Negocio o Instagram (opcional)
                <input className={inputClass} maxLength={100} autoComplete="off" value={business} onChange={(event) => setBusiness(event.target.value)} />
              </label>
            </div>
            <label className="grid min-w-0 gap-1 text-sm text-zinc-200">¿Qué querés mejorar? (opcional)
              <input className={inputClass} maxLength={160} value={goal} onChange={(event) => setGoal(event.target.value)} />
            </label>
            <button type="submit" className={`w-full sm:w-fit ${buttonClass}`}>Pedir revisión por WhatsApp <ArrowUpRight aria-hidden="true" className="size-4 shrink-0" /></button>
            <p className="text-xs leading-relaxed text-zinc-400">Estos datos se agregan al borrador para que BPR pueda responderte. Nada se envía hasta que vos mandes el mensaje en WhatsApp.</p>
          </form>
        )}
      </div>
    </section>
  );
}
