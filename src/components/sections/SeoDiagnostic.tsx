"use client";

import { useState, type FormEvent } from "react";
import posthog from "posthog-js";
import { ArrowRight, ArrowUpRight, Check, ScanLine, SearchCheck } from "lucide-react";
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
  const [email, setEmail] = useState("");
  const [leadNotice, setLeadNotice] = useState("");
  const [result, setResult] = useState<SeoDiagnosis | null>(null);
  const [noSite, setNoSite] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [business, setBusiness] = useState("");
  const [goal, setGoal] = useState("");
  const assessment = result ? scoreSeo(result) : null;

  async function diagnose(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const contactEmail = email.trim();
    if (loading || result || !url.trim() || !contactEmail) return;
    setLoading(true);
    setResult(null);
    setError("");
    setLeadNotice("");
    track("seo_diagnostic_started", "with_site");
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
        return;
      }
      const diagnosis = data as SeoDiagnosis;
      setResult(diagnosis);
      track("seo_diagnostic_result", "with_site");

      // The on-screen result never waits for the email. The contact endpoint
      // uses the existing rate limit and sends only to the configured BPR inbox.
      try {
        const delivery = await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ source: "seo_diagnostic", email: contactEmail, reviewedHost: diagnosis.host, diagnosis }),
          keepalive: true,
        });
        if (!delivery.ok) throw new Error("Contact notification not accepted");
      } catch {
        setLeadNotice("El diagnóstico está listo, pero no pudimos avisarle a BPR por correo. Si querés seguimiento, escribinos por WhatsApp.");
      }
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
      noSite ? "Hola, quiero crear mi web con BPR Soluciones." : "Hola, hice el diagnóstico SEO de BPR y quiero una revisión.",
      name.trim() ? `Nombre: ${name.trim()}` : "",
      business.trim() ? `Negocio: ${business.trim()}` : "",
      goal.trim() ? `${noSite ? "Objetivo de mi web" : "Quiero mejorar"}: ${goal.trim()}` : "",
      noSite ? "Todavía no tengo web propia." : result ? `Sitio revisado: ${result.host}` : "",
      result && assessment ? `Nota preliminar: ${assessment.score}/10. Señal de indexación: ${assessment.indexation.score}/10; título: ${assessment.title.score}/10; descripción: ${assessment.description.score}/10.` : "",
    ].filter(Boolean).join("\n"));
    track("seo_diagnostic_review_clicked", noSite ? "without_site" : "with_site");
    window.open(next.href, "_blank", "noopener,noreferrer");
  }

  return (
    <section id="diagnostico-seo" aria-labelledby="seo-diagnosis-title" data-clarity-mask="true"
      className="ph-no-capture ph-mask mx-auto my-12 w-full max-w-6xl scroll-mt-40 px-3 sm:my-16 sm:px-6">
      <div className="min-w-0 rounded-[1.75rem] border border-white/15 bg-[#0b1014] shadow-[0_24px_90px_-36px_rgba(206,255,58,0.34)]">
        <div className="grid min-w-0 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)]">
          <div className="relative isolate min-w-0 overflow-hidden rounded-t-[1.65rem] bg-[#d5ff38] p-5 text-[#151a06] sm:p-8 lg:rounded-t-none lg:rounded-tl-[1.65rem] lg:p-10">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 opacity-[0.13] [background-image:linear-gradient(#151a06_1px,transparent_1px),linear-gradient(90deg,#151a06_1px,transparent_1px)] [background-size:26px_26px]" />
            <ScanLine aria-hidden="true" strokeWidth={0.6} className="pointer-events-none absolute -bottom-14 -right-12 -z-10 size-56 opacity-20 sm:size-80" />
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-[0.6875rem] font-bold uppercase tracking-widest">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#151a06] px-3 py-1.5 text-[#d5ff38]">
                <SearchCheck aria-hidden="true" className="size-4 shrink-0" /> Diagnóstico SEO
              </span>
              <span>Gratis</span>
            </div>
            <h2 id="seo-diagnosis-title" className="font-heading mt-6 text-[clamp(2.45rem,8vw,5.45rem)] font-black leading-[0.92] tracking-[-0.075em] text-[#151a06]">
              Tu web,<br />bajo la lupa.
            </h2>
            <p className="mt-5 max-w-sm text-sm font-semibold leading-relaxed text-[#29350d] sm:text-base">
              Revisá cómo está preparada tu página para aparecer en Google. El resultado se muestra acá mismo.
            </p>
          </div>
          <div className="min-w-0 p-5 sm:p-8 lg:p-9">
            <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#d5ff38]">Escaneo básico</p>
            <p className="mt-2 text-lg font-bold leading-snug text-white sm:text-xl">Tres chequeos. Una nota del 1 al 10.</p>
            <ul aria-label="Qué revisa el diagnóstico" className="mt-3 flex flex-wrap gap-1.5 text-xs font-semibold text-zinc-200">
              <li className="rounded-full border border-white/15 px-2.5 py-1">Título</li>
              <li className="rounded-full border border-white/15 px-2.5 py-1">Descripción</li>
              <li className="rounded-full border border-white/15 px-2.5 py-1">Señal de indexación</li>
            </ul>

            {!noSite ? (
              <form onSubmit={diagnose} className="mt-6 grid min-w-0 gap-2.5" aria-busy={loading}>
                <label htmlFor="diagnostic-url" className="text-sm font-semibold text-white">Dirección pública de tu web</label>
                <div className="grid min-w-0 gap-2">
                  <input id="diagnostic-url" type="text" inputMode="url" autoComplete="off" autoCapitalize="none" spellCheck={false} required maxLength={1000}
                    value={url} readOnly={loading} onChange={(event) => {
                      const next = event.target.value;
                      if (next.trim() !== url.trim()) {
                        setResult(null);
                        setLeadNotice("");
                        setError("");
                      }
                      setUrl(next);
                    }}
                    placeholder="ejemplo.uy" aria-describedby="diagnostic-url-help" className={inputClass} />
                </div>
                <p id="diagnostic-url-help" className="text-xs text-zinc-400">Usá una página HTTPS sin iniciar sesión. No pegues enlaces privados.</p>
                <label htmlFor="diagnostic-email" className="mt-2 text-sm font-semibold text-white">Tu correo electrónico <span className="text-xs font-normal text-zinc-400">(obligatorio)</span></label>
                <input id="diagnostic-email" type="email" autoComplete="email" autoCapitalize="none" spellCheck={false}
                  required maxLength={254} value={email} readOnly={loading} onChange={(event) => setEmail(event.target.value)}
                  placeholder="tu@empresa.uy" aria-describedby="diagnostic-email-help" data-clarity-mask="true"
                  className={`${inputClass} ph-no-capture ph-mask`} />
                <p id="diagnostic-email-help" className="text-xs leading-relaxed text-zinc-400">
                  BPR recibe tu correo, el dominio y el resultado del diagnóstico para poder contactarte sobre esta consulta. El resultado aparece en pantalla.
                </p>
                <button type="submit" disabled={loading || Boolean(result)} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#d5ff38] px-4 py-2 text-center text-sm font-extrabold text-[#151a06] transition-colors hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d5ff38] disabled:cursor-not-allowed disabled:opacity-60">
                  {result ? <>Informe finalizado <Check aria-hidden="true" className="size-4 shrink-0" /></> : <>{loading ? "Revisando…" : "Revisar mi web"} <ArrowRight aria-hidden="true" className="size-4 shrink-0" /></>}
                </button>
                <button type="button" disabled={loading} className={`justify-self-start ${linkClass}`}
                  onClick={() => { setNoSite(true); setError(""); setLeadNotice(""); setResult(null); track("seo_diagnostic_started", "without_site"); track("seo_diagnostic_result", "without_site"); }}>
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
          </div>
        </div>

        {(loading || error || result || noSite) && (
          <div className="min-w-0 border-t border-white/10 px-5 pb-5 pt-3 sm:px-8 sm:pb-8 lg:px-10">
            {loading && !result && <p role="status" className="mt-2 text-sm text-zinc-300">Buscando los datos de la página…</p>}
            {leadNotice && <p role="status" className="mt-3 rounded-lg border border-amber-200/30 p-3 text-sm text-amber-100">{leadNotice}</p>}
            {error && <p role="alert" className="mt-3 rounded-lg border border-amber-200/30 p-3 text-sm text-amber-100">{error}</p>}

            {result && assessment && (
              <div className="mt-5 min-w-0" aria-live="polite">
                <h3 className="text-lg font-semibold text-white [overflow-wrap:anywhere]">Resultado para {result.host}</h3>
                <div className="mt-3 flex min-w-0 flex-wrap items-center gap-3 rounded-xl border border-[#d5ff38]/[0.45] bg-[#d5ff38]/[0.08] p-4 sm:p-6">
                  <p className="font-heading text-5xl font-black leading-none tracking-tight tabular-nums text-[#d5ff38] sm:text-7xl">{assessment.score}<span className="text-xl">/10</span></p>
                  <div className="min-w-0 flex-1 basis-44">
                    <p className="text-sm font-semibold text-white">Puntuación SEO inicial</p>
                    <p className="mt-1 text-xs text-zinc-300">Esta nota resume los tres chequeos básicos de esta página.</p>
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
                <h3 className="font-semibold text-white">{noSite ? "¿Querés que te ayudemos a crear tu web?" : "¿Querés que BPR lo mire con vos?"}</h3>
                <div className="grid min-w-0 gap-3 sm:grid-cols-2">
                  <label className="grid min-w-0 gap-1 text-sm text-zinc-200">Tu nombre (opcional)
                    <input className={inputClass} maxLength={80} autoComplete="given-name" value={name} onChange={(event) => setName(event.target.value)} />
                  </label>
                  <label className="grid min-w-0 gap-1 text-sm text-zinc-200">Negocio o Instagram (opcional)
                    <input className={inputClass} maxLength={100} autoComplete="off" value={business} onChange={(event) => setBusiness(event.target.value)} />
                  </label>
                </div>
                <label className="grid min-w-0 gap-1 text-sm text-zinc-200">{noSite ? "¿Qué te gustaría lograr con tu web?" : "¿Qué querés mejorar?"} (opcional)
                  <input className={inputClass} maxLength={160} value={goal} onChange={(event) => setGoal(event.target.value)} />
                </label>
                <button type="submit" className={`w-full sm:w-fit ${buttonClass}`}>{noSite ? "Quiero crear mi web" : "Pedir revisión por WhatsApp"} <ArrowUpRight aria-hidden="true" className="size-4 shrink-0" /></button>
                <p className="text-xs leading-relaxed text-zinc-400">Estos campos se agregan al borrador. El mensaje de WhatsApp solo se envía si vos lo mandás.</p>
              </form>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
