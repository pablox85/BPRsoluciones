"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { BatteryCharging, Zap, Info, ArrowUpRight, Clock3, Calculator, ReceiptText, Percent, X } from "lucide-react";
import { estimateCharge, tariff } from "./calculation";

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
          type="number" min={min} max={max} step={step} required inputMode={step === "1" ? "numeric" : "decimal"} value={value}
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
  const [energyDiscount, setEnergyDiscount] = useState("0");
  const [baseDiscount, setBaseDiscount] = useState("0");
  const [mode, setMode] = useState<"bateria" | "kwh">("bateria");
  const [capacity, setCapacity] = useState("38");
  const [initial, setInitial] = useState("20");
  const [final, setFinal] = useState("79");
  const [metered, setMetered] = useState("20");
  const [idle, setIdle] = useState("0");
  const [result, setResult] = useState<ChargeResult | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);

  const energyValid = mode === "bateria"
    ? valid(capacity, 1, 500) && valid(initial, 0, 99) && valid(final, 0, 100) && Number(final) > Number(initial)
    : valid(metered, 0.01, 500);
  const inputValid = energyValid && valid(idle, 0, 10080) && valid(energyDiscount, 0, 100) && valid(baseDiscount, 0, 100);
  const kWh = mode === "bateria" ? Number(capacity) * (Number(final) - Number(initial)) / 100 : Number(metered);

  function calculate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    if (!inputValid) return;
    setResult({
      ...estimateCharge({ kWh, idleMinutes: Number(idle), energyDiscount: Number(energyDiscount) / 100, baseDiscount: Number(baseDiscount) / 100 }),
      kWh,
    });
    dialog.current?.showModal();
  }

  return (
    <section className="mx-auto max-w-5xl px-4 pb-20 pt-10 sm:px-8 sm:pt-16">
      <div className="mb-7 max-w-3xl sm:mb-9">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-neon-mint/30 bg-neon-mint/10 px-3 py-1.5 text-xs font-bold uppercase tracking-widest text-neon-mint">
          <Zap size={15} aria-hidden="true" /> Herramienta gratuita de BPR
        </div>
        <h1 className="text-3xl font-bold leading-tight sm:text-5xl">Calculadora de carga <span className="text-neon-mint">eléctrica</span></h1>
        <p className="mt-3 text-base text-slate-300 sm:text-lg">Ingresá los datos de tu carga, elegí los descuentos y comprobá el costo en segundos.</p>
        <p className="mt-3 inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-300"><BatteryCharging size={17} className="text-neon-mint" aria-hidden="true" /> UTE · Carga rápida (DC) · 2027 · IVA incluido</p>
      </div>

      <form className={panel} onSubmit={calculate} noValidate>
        <div className="grid gap-7 lg:grid-cols-2 lg:gap-9">
          <div className="min-w-0">
            <StepTitle number="1">Energía de la carga</StepTitle>
            <fieldset className="mb-4">
              <legend className="sr-only">Cómo calcular la energía</legend>
              <div className="grid grid-cols-2 gap-2">
                {(["bateria", "kwh"] as const).map((value) => {
                  const Icon = value === "bateria" ? BatteryCharging : Zap;
                  return (
                    <label key={value} className={`flex min-w-0 cursor-pointer flex-col items-center gap-2 rounded-xl border p-3 text-center text-sm font-semibold focus-within:ring-2 focus-within:ring-neon-mint ${mode === value ? "border-neon-mint bg-neon-mint/10 text-neon-mint" : "border-white/15 text-slate-300"}`}>
                      <input className="sr-only" type="radio" name="mode" value={value} checked={mode === value} onChange={() => setMode(value)} />
                      <Icon size={23} aria-hidden="true" />
                      {value === "bateria" ? "Por batería (%)" : "Por kWh cargados"}
                    </label>
                  );
                })}
              </div>
            </fieldset>
            {mode === "bateria" ? (
              <div className="space-y-4">
                <NumericField label="Capacidad útil de la batería" unit="kWh" value={capacity} onChange={setCapacity} min={1} max={500} />
                <div className="grid grid-cols-2 gap-3">
                  <NumericField label="Batería inicial" unit="%" value={initial} onChange={setInitial} min={0} max={99} step="1" />
                  <NumericField label="Batería final" unit="%" value={final} onChange={setFinal} min={1} max={100} step="1" />
                </div>
                {energyValid && (
                  <div className="rounded-xl border border-white/10 bg-black/20 p-3">
                    <div className="mb-2 flex justify-between text-xs font-semibold text-slate-300"><span>{initial}% inicial</span><span className="text-neon-mint">{final}% final</span></div>
                    <div className="relative h-3 overflow-hidden rounded-full bg-white/10" aria-hidden="true">
                      <div className="absolute inset-y-0 left-0 bg-slate-500" style={{ width: initial + "%" }} />
                      <div className="absolute inset-y-0 bg-neon-mint motion-safe:transition-all motion-safe:duration-200" style={{ left: initial + "%", width: Number(final) - Number(initial) + "%" }} />
                    </div>
                    <p className="mt-2 text-sm font-semibold text-white">Energía estimada: <span className="text-neon-mint">{currency.format(kWh)} kWh</span></p>
                  </div>
                )}
                <p className="text-xs text-slate-400">La estimación por batería no incluye pérdidas de carga.</p>
              </div>
            ) : (
              <NumericField label="Energía cargada (kWh)" unit="kWh" value={metered} onChange={setMetered} min={0.01} max={500} />
            )}
          </div>

          <div className="min-w-0 space-y-7">
            <div>
              <StepTitle number="2">Descuentos manuales <Percent size={18} className="text-neon-mint" aria-hidden="true" /></StepTitle>
              <div className="grid grid-cols-2 gap-3">
                <NumericField label="Energía (%)" unit="%" value={energyDiscount} onChange={setEnergyDiscount} min={0} max={100} />
                <NumericField label="Cargo base (%)" unit="%" value={baseDiscount} onChange={setBaseDiscount} min={0} max={100} />
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-400">Independientes entre sí. No se aplica ningún descuento automático.</p>
            </div>
            <div>
              <StepTitle number="3">Tiempo sin cargar <Clock3 size={18} className="text-neon-mint" aria-hidden="true" /></StepTitle>
              <NumericField label="Minutos conectado sin cargar" unit="min" value={idle} onChange={setIdle} min={0} max={10080} step="1" />
              <p className="mt-2 text-xs leading-relaxed text-slate-400">Los primeros 10 minutos no se cobran.</p>
            </div>
          </div>
        </div>
        {submitted && !inputValid && <p role="alert" className="mt-5 rounded-lg border border-amber-400/30 p-3 text-sm text-amber-200">Revisá los datos: descuentos entre 0 y 100%, energía positiva y porcentaje final mayor al inicial si calculás por batería.</p>}
        <button type="submit" className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-neon-mint px-5 py-4 text-base font-extrabold text-ink-950 shadow-glow transition hover:bg-emerald-200 active:scale-[0.99] motion-reduce:transition-none">
          <Calculator size={21} aria-hidden="true" /> Calcular
        </button>
      </form>

      <dialog ref={dialog} aria-labelledby="charge-result-title"
        onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}
        className="m-auto w-[calc(100%-2rem)] max-w-md max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain rounded-2xl border border-neon-mint/25 bg-[#101f22] p-0 text-white shadow-2xl backdrop:bg-black/75 backdrop:backdrop-blur-sm">
        <div className="p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 id="charge-result-title" className="flex items-center gap-2 text-xl font-bold"><ReceiptText size={22} className="text-neon-mint" aria-hidden="true" /> Detalle de la carga</h2>
            <button type="button" aria-label="Cerrar detalle" onClick={() => dialog.current?.close()} className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/15 bg-white/5 text-white hover:bg-white/10"><X size={22} aria-hidden="true" /></button>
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
                  <Line label={`Descuento energía (${currency.format(result.energyDiscount * 100)}%)`} value={result.kWh * tariff.energy - result.energy} discount />
                  <div className="mt-1 flex justify-between gap-3 text-sm font-bold"><dt>Subtotal energía</dt><dd>{money(result.energy)}</dd></div>
                </div>
                <div className="py-3">
                  <Line label="Cargo base" value={tariff.base} />
                  <Line label={`Descuento cargo base (${currency.format(result.baseDiscount * 100)}%)`} value={tariff.base - result.base} discount />
                  <div className="mt-1 flex justify-between gap-3 text-sm font-bold"><dt>Subtotal cargo base</dt><dd>{money(result.base)}</dd></div>
                </div>
                <div className="py-3">
                  <Line label={`Tiempo sin carga · ${result.billableIdleMinutes} min`} value={result.idle} />
                </div>
                <div className="pt-3">
                  <Line label="Total sin descuentos" value={result.total + result.savings} />
                  <Line label="Descuentos totales" value={result.savings} discount />
                  <div className="mt-2 flex justify-between gap-3 border-t border-white/10 pt-3 text-lg font-extrabold text-neon-mint"><dt>Total a pagar</dt><dd>{money(result.total)}</dd></div>
                </div>
              </dl>
              <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-slate-400"><Info size={16} className="mt-0.5 shrink-0" aria-hidden="true" /> Estimación con las tarifas redondeadas de UTE y los descuentos ingresados. El importe real puede variar.</p>
            </>
          )}
          <button type="button" onClick={() => dialog.current?.close()} className="mt-5 w-full rounded-xl border border-white/15 px-4 py-3 text-sm font-bold hover:bg-white/10">Volver a calcular</button>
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
