"use client";

import posthog from "posthog-js";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { BatteryCharging, Zap, Info, ArrowUpRight, Clock3, Calculator, ReceiptText, X } from "lucide-react";
import { estimateCharge, chargeDiscounts, tariff } from "./calculation";
import styles from "./ChargeCalculator.module.css";

const currency = new Intl.NumberFormat("es-UY", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const money = (value: number) => "$ " + currency.format(value);
const valid = (value: string, min: number, max: number) =>
  value.trim() !== "" && Number.isFinite(Number(value)) && Number(value) >= min && Number(value) <= max;
const panel = "rounded-2xl border border-white/10 bg-[#101f22] p-5 sm:p-7 shadow-lg shadow-black/20";

function NumericField({ label, value, onChange, min, max, unit, step = "any" }: {
  label: string; value: string; onChange: (value: string) => void; min: number; max: number; unit: string; step?: string;
}) {
  return (
    <label className="block min-w-0 text-sm font-semibold text-slate-200">
      {label}
      <span className="mt-2 flex items-center gap-2 rounded-xl border border-white/15 bg-[#071014] px-3 focus-within:border-neon-mint focus-within:ring-1 focus-within:ring-neon-mint">
        <input className="min-w-0 w-full bg-transparent py-3 text-lg font-bold tabular-nums text-white outline-none focus-visible:outline-none"
          type="number" data-ev-replay-number="true" min={min} max={max} step={step} required inputMode={step === "1" ? "numeric" : "decimal"} value={value}
          onFocus={() => { if (value === "0") onChange(""); }}
          onBlur={() => { if (min === 0 && value === "") onChange("0"); }}
          onChange={(e) => onChange(e.target.value.replace(/^0+(?=\d)/, ""))} />
        <span aria-hidden="true" className="shrink-0 text-sm text-slate-400">{unit}</span>
      </span>
    </label>
  );
}

function StepTitle({ number, children }: { number: string; children: ReactNode }) {
  return (
    <h2 className="mb-4 flex items-center gap-2.5 text-lg font-bold text-white">
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-neon-mint/20 bg-neon-mint/10 text-sm text-neon-mint">{number}</span>
      {children}
    </h2>
  );
}

function Line({ label, value, discount = false }: { label: string; value: number; discount?: boolean }) {
  return (
    <div className={`flex items-start justify-between gap-3 py-1.5 text-sm ${discount ? "text-neon-mint" : "text-slate-300"}`}>
      <dt>{label}</dt>
      <dd className="shrink-0 font-semibold tabular-nums">{discount && value > 0 ? "−" : ""}{money(value)}</dd>
    </div>
  );
}

type ChargeResult = ReturnType<typeof estimateCharge> & { kWh: number };

export function ChargeCalculator() {
  const [profile, setProfile] = useState<"particular" | "profesional" | "">("");
  const [final, setFinal] = useState("79");
  const [metered, setMetered] = useState("20");
  const [idle, setIdle] = useState("0");
  const [result, setResult] = useState<ChargeResult | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [closing, setClosing] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);

  const inputValid = profile !== "" && valid(metered, 0.01, 500) && valid(final, 0, 100) && valid(idle, 0, 10080 * tariff.idle);
  const kWh = Number(metered);
  const discounts = profile ? chargeDiscounts(profile, Number(final)) : null;

  function closeModal() {
    if (closing) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      dialog.current?.close();
    } else {
      setClosing(true);
    }
  }

  function calculate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    if (!inputValid || !discounts) return;
    setResult({
      ...estimateCharge({ kWh, idleCharge: Number(idle), ...discounts }),
      kWh,
    });
    dialog.current?.showModal();
    posthog.capture("ev_charge_calculated");
    window.gtag?.("event", "ev_charge_calculated", {
      page_path: window.location.pathname,
      page_location: window.location.href,
      page_title: document.title,
    });
  }

  return (
    <section className="mx-auto max-w-5xl px-4 pb-20 pt-10 sm:px-8 sm:pt-16">
      <div className="mb-7 max-w-3xl sm:mb-9">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-neon-mint/30 bg-neon-mint/10 px-3 py-1.5 text-xs font-bold uppercase tracking-widest text-neon-mint">
          <Zap size={15} aria-hidden="true" /> Herramienta gratuita de BPR
        </div>
        <h1 className="text-3xl font-bold leading-tight sm:text-5xl">Calculadora de carga <span className="text-neon-mint">eléctrica</span></h1>
        <p className="mt-3 text-base text-slate-300 sm:text-lg">Ingresá los kWh cargados y el porcentaje final de batería, y seleccioná tu tipo de carga.</p>
        <p className="mt-3 inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-300"><BatteryCharging size={17} className="text-neon-mint" aria-hidden="true" /> UTE · Carga rápida (DC) · 2027 · IVA incluido</p>
      </div>

      <form className={panel} onSubmit={calculate} noValidate>
        <div className="grid gap-7 lg:grid-cols-2 lg:gap-9">
          <div className="min-w-0">
            <StepTitle number="1">Energía de la carga</StepTitle>
            <div className="space-y-4">
              <NumericField label="Energía cargada (kWh)" unit="kWh" value={metered} onChange={setMetered} min={0.01} max={500} />
              <NumericField label="Batería final" unit="%" value={final} onChange={setFinal} min={0} max={100} step="1" />
            </div>
          </div>
          <div className="min-w-0 space-y-7">
            <div>
              <StepTitle number="2">Tiempo sin cargar <Clock3 size={18} className="text-neon-mint" aria-hidden="true" /></StepTitle>
              <NumericField label="Importe cobrado sin cargar" unit="$" value={idle} onChange={setIdle} min={0} max={10080 * tariff.idle} />
              <p className="mt-2 text-xs leading-relaxed text-slate-400">Ingresá el importe con IVA. Los primeros 10 minutos no se cobran.</p>
            </div>
          </div>
        </div>
        <fieldset className="mt-7">
          <legend className="mb-2 text-sm font-semibold text-slate-200">Tipo de carga (obligatorio)</legend>
          <div className="grid grid-cols-2 gap-2">
            {(["particular", "profesional"] as const).map((value) => (
              <label key={value} className={`flex cursor-pointer items-center justify-center rounded-xl border px-3 py-3 text-center text-sm font-semibold focus-within:ring-2 focus-within:ring-neon-mint ${profile === value ? "border-neon-mint bg-neon-mint/10 text-neon-mint" : "border-white/15 text-slate-300"}`}>
                <input className="sr-only" type="radio" name="profile" required checked={profile === value} onChange={() => setProfile(value)} />
                {value === "particular" ? "Particular" : "Uber / Cabify / Taxi"}
              </label>
            ))}
          </div>
        </fieldset>
        {profile && discounts && valid(final, 0, 100) && (
          <div className="mt-3 rounded-xl border border-white/10 bg-black/20 p-3">
            <p className="text-sm font-semibold text-slate-300">
              {profile === "profesional" ? "100% de descuento en el cargo base y 40% en energía" : discounts.baseDiscount > 0 ? "50% de descuento en el cargo base" : "Cargo base sin descuento"}
            </p>
            <p className="mt-1 text-xs text-slate-400">{profile === "profesional" ? "Beneficio habilitado con tarjeta UTE. Para Uber y Cabify, estas condiciones rigen de enero a marzo de 2027." : "Particulares: 50% de descuento en el cargo base si finalizás la carga por debajo del 80%."}</p>
          </div>
        )}
        {submitted && !inputValid && <p role="alert" className="mt-5 rounded-lg border border-amber-400/30 p-3 text-sm text-amber-200">{profile === "" ? "Seleccioná Particular o Uber / Cabify / Taxi para calcular." : "Revisá los datos: energía positiva, batería final entre 0 y 100% e importe sin carga válido."}</p>}
        <button type="submit" onClick={() => posthog.capture("ev_calculate_clicked")} className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-neon-mint px-5 py-4 text-base font-extrabold text-ink-950 shadow-glow transition hover:bg-emerald-200 active:scale-[0.99] motion-reduce:transition-none">
          <Calculator size={21} aria-hidden="true" /> Calcular
        </button>
      </form>

      <dialog ref={dialog} aria-labelledby="charge-result-title"
        onClick={(event) => { if (event.target === event.currentTarget) closeModal(); }}
        onCancel={(event) => { event.preventDefault(); closeModal(); }}
        onClose={() => setClosing(false)}
        onAnimationEnd={(event) => {
          if (closing && event.target === event.currentTarget && !event.nativeEvent.pseudoElement) dialog.current?.close();
        }}
        className={`${styles.dialog} ${closing ? styles.closing : ""} m-auto w-[calc(100%-2rem)] max-w-md max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain rounded-2xl border border-neon-mint/25 bg-[#101f22] p-0 text-white shadow-2xl backdrop:bg-black/75 backdrop:backdrop-blur-sm`}>
        <div className="p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 id="charge-result-title" className="flex items-center gap-2 text-xl font-bold"><ReceiptText size={22} className="text-neon-mint" aria-hidden="true" /> Detalle de la carga</h2>
            <button type="button" aria-label="Cerrar detalle" onClick={closeModal} className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/15 bg-white/5 text-white hover:bg-white/10"><X size={22} aria-hidden="true" /></button>
          </div>
          {result && (
            <>
              <div className="my-4 rounded-xl border border-neon-mint/20 bg-neon-mint/10 p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-neon-mint">Total estimado con IVA</p>
                <p data-testid="total" className="mt-1 break-words text-4xl font-extrabold tabular-nums tracking-tight text-white">{money(result.total)}</p>
                <p className="mt-1 text-sm text-slate-300">{currency.format(result.kWh)} kWh · Pesos uruguayos</p>
              </div>
              <dl className="divide-y divide-white/10">
                <div className="pb-3">
                  <Line label={`Energía · ${currency.format(result.kWh)} kWh × ${money(tariff.energy)}`} value={result.kWh * tariff.energy} />
                  {result.energyDiscount > 0 && <Line label={`Descuento energía (${currency.format(result.energyDiscount * 100)}%)`} value={result.kWh * tariff.energy - result.energy} discount />}
                  <div className="mt-1 flex justify-between gap-3 text-sm font-bold"><dt>Subtotal energía</dt><dd>{money(result.energy)}</dd></div>
                </div>
                <div className="py-3">
                  <Line label="Cargo base" value={tariff.base} />
                  <Line label={`Descuento cargo base (${currency.format(result.baseDiscount * 100)}%)`} value={tariff.base - result.base} discount />
                  <div className="mt-1 flex justify-between gap-3 text-sm font-bold"><dt>Subtotal cargo base</dt><dd>{money(result.base)}</dd></div>
                </div>
                <div className="py-3">
                  <Line label="Importe por tiempo sin carga" value={result.idle} />
                  <div className="flex justify-between gap-3 py-1.5 text-sm text-slate-300">
                    <dt>Minutos cobrados (estimados)</dt>
                    <dd className="shrink-0 font-semibold tabular-nums">{currency.format(result.billableIdleMinutes)} min</dd>
                  </div>
                  <div className="flex justify-between gap-3 py-1.5 text-sm font-bold">
                    <dt>Tiempo total sin cargar (estimado)</dt>
                    <dd className="shrink-0 tabular-nums">{result.totalIdleMinutes === null ? "0–10 min" : currency.format(result.totalIdleMinutes) + " min"}</dd>
                  </div>
                </div>
                <div className="pt-3">
                  <Line label="Total sin descuentos" value={result.total + result.savings} />
                  <Line label="Descuentos totales" value={result.savings} discount />
                  <div className="mt-2 flex justify-between gap-3 border-t border-white/10 pt-3 text-lg font-extrabold text-neon-mint"><dt>Total a pagar</dt><dd>{money(result.total)}</dd></div>
                </div>
              </dl>
              <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-slate-400"><Info size={16} className="mt-0.5 shrink-0" aria-hidden="true" /> Estimación con las tarifas redondeadas de UTE. El importe real puede variar.</p>
            </>
          )}
          <button type="button" onClick={closeModal} className="mt-5 w-full rounded-xl border border-white/15 px-4 py-3 text-sm font-bold hover:bg-white/10">Volver a calcular</button>
        </div>
      </dialog>

      <div className="mt-6 rounded-2xl border border-white/10 bg-black/15 p-5 sm:p-7">
        <h2 className="text-xl font-bold">Tarifas de referencia y beneficios</h2>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[["Cargo base", money(tariff.base), "por sesión"], ["Energía", money(tariff.energy), "por kWh"], ["Tiempo sin carga", money(tariff.idle), "por minuto excedente"]].map(([label, value, unit]) => (
            <div key={label} className="rounded-xl border border-white/10 p-4">
              <div className="text-sm text-slate-400">{label}</div><div className="mt-1 text-xl font-bold">{value}</div><div className="text-xs text-slate-400">{unit}</div>
            </div>
          ))}
        </div>
        <ul className="mt-5 space-y-2 text-sm leading-relaxed text-slate-300">
          <li><strong className="text-white">Particulares:</strong> mitad del cargo base si la sesión termina antes del 80%.</li>
          <li><strong className="text-white">Taxis:</strong> 40% de descuento en energía y 100% en cargo base durante 2027, con beneficio habilitado.</li>
          <li><strong className="text-white">Uber, Cabify y remises por aplicaciones:</strong> 40% en energía todo el año; cargo base exonerado de enero a marzo y, desde abril, si la carga termina al 80% o menos. Requiere tarjeta UTE habilitada.</li>
        </ul>
        <p className="mt-4 text-xs leading-relaxed text-slate-400">Las condiciones de elegibilidad y eventuales restricciones adicionales deben confirmarse con UTE. Tarifas de referencia vigentes desde enero de 2027; no se actualizan por conexión en directo con UTE.</p>
        <a href="https://www.ute.com.uy/movilidad-sostenible-carga" target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-neon-mint hover:underline">Consultar tarifas oficiales de UTE <ArrowUpRight size={15} aria-hidden="true" /></a>
      </div>
    </section>
  );
}
