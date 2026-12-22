"use client";

import { useRef, type FormEvent } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ArrowRight, ScanLine, X } from "lucide-react";
import { useDiagnostic } from "@/components/seo/DiagnosticProvider";
import { useDraggableDiagnostic } from "@/components/ui/useDraggableDiagnostic";

const inputClass = "min-h-11 w-full min-w-0 rounded-xl border border-white/20 bg-black/25 px-3 text-base text-white focus-visible:outline-2 focus-visible:outline-[#d5ff38]";

function DiagnosticLauncher() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const drag = useDraggableDiagnostic(buttonRef, () => { if (!dialogRef.current?.open) dialogRef.current?.showModal(); });
  const { url, email, result, loading, error, changeUrl, changeEmail, diagnose } = useDiagnostic();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    const ready = result ? true : await diagnose();
    // Closing the panel while the scan runs must not force a navigation.
    if (!ready || !dialogRef.current?.open) return;
    dialogRef.current.close();
    router.push("/#resultado-diagnostico-seo", { scroll: false });
  }

  return (
    <div data-clarity-mask="true" className="ph-no-capture ph-mask">
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="dialog"
        aria-controls="floating-seo-dialog"
        className={`fixed touch-none select-none bottom-[max(20%,calc(env(safe-area-inset-bottom)_+_1rem))] left-[max(1rem,env(safe-area-inset-left))] z-50 inline-flex min-h-11 max-w-[calc(100vw-5.5rem)] items-center gap-2 rounded-full border border-[#d5ff38] bg-[#d5ff38] px-4 py-2.5 text-sm font-extrabold text-[#151a06] shadow-[0_6px_24px_rgba(213,255,56,0.28),0_4px_16px_rgba(0,0,0,0.4)] hover:bg-white hover:border-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d5ff38] ${drag.dragging ? "cursor-grabbing transition-none" : "cursor-grab transition-[left,top,background-color,box-shadow] duration-300 motion-reduce:transition-none"}`}
        data-floating-seo
        style={drag.style}
        onPointerDown={drag.pointerDown}
        onPointerMove={drag.pointerMove}
        onPointerUp={drag.finish}
        onPointerCancel={drag.finish}
        onLostPointerCapture={drag.finish}
        onClick={drag.activate}
      >
        <ScanLine className="size-5 shrink-0" aria-hidden="true" /> Diagnóstico SEO
      </button>
      <dialog
        ref={dialogRef}
        id="floating-seo-dialog"
        aria-labelledby="floating-seo-title"
        className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%_-_2rem)] max-w-md overflow-y-auto rounded-3xl border border-white/15 bg-[#0b1014] p-0 text-white shadow-2xl backdrop:bg-black/65 backdrop:backdrop-blur-sm"
        onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}
      >
        <div className="min-w-0 p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#d5ff38]">Gratis · Escaneo básico</p>
              <h2 id="floating-seo-title" className="font-heading mt-2 text-2xl font-black tracking-tight sm:text-3xl">Diagnóstico SEO</h2>
            </div>
            <button type="button" aria-label="Cerrar diagnóstico" className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-white/15 hover:bg-white/10" onClick={() => dialogRef.current?.close()}>
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-zinc-300">Revisá tu web y mirá el informe completo en Inicio.</p>
          <form onSubmit={submit} aria-busy={loading} className="mt-5 grid min-w-0 gap-2.5">
            <label htmlFor="floating-seo-url" className="text-sm font-semibold">Dirección pública de tu web</label>
            <input id="floating-seo-url" required type="text" inputMode="url" autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={1000} readOnly={loading} value={url} onChange={(e) => changeUrl(e.target.value)} placeholder="ejemplo.uy" className={inputClass} />
            <p className="text-xs text-zinc-400">Usá una página HTTPS sin iniciar sesión.</p>
            <label htmlFor="floating-seo-email" className="mt-1 text-sm font-semibold">Tu correo electrónico (obligatorio)</label>
            <input id="floating-seo-email" required type="email" autoComplete="email" autoCapitalize="none" spellCheck={false} maxLength={254} readOnly={loading || Boolean(result)} value={email} onChange={(e) => changeEmail(e.target.value)} placeholder="tu@empresa.uy" aria-describedby="floating-seo-privacy" className={inputClass} />
            <p id="floating-seo-privacy" className="text-xs leading-relaxed text-zinc-400">BPR recibe tu correo, el dominio y el resultado para poder contactarte sobre esta consulta.</p>
            {error && <p role="alert" className="rounded-xl border border-amber-200/30 p-3 text-sm text-amber-100">{error}</p>}
            {loading && <p role="status" className="text-sm text-zinc-300">Buscando los datos de la página…</p>}
            <button type="submit" disabled={loading} className="mt-1 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#d5ff38] px-4 py-2 text-center text-sm font-extrabold text-[#151a06] transition-colors hover:bg-white disabled:opacity-60">
              {loading ? "Diagnosticando…" : result ? "Ver mi diagnóstico" : "Diagnosticar"} <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
            </button>
          </form>
        </div>
      </dialog>
    </div>
  );
}

export function FloatingSeoDiagnostic() {
  const pathname = usePathname();
  return pathname === "/" ? null : <DiagnosticLauncher key={pathname} />;
}
