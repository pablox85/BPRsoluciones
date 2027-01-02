"use client";

import { useState, useSyncExternalStore } from "react";
import { BatteryCharging, Zap, Info, ArrowUpRight, Clock3 } from "lucide-react";
import { estimateCharge, tariff, type Profile, type Period } from "./calculation";

const currency = new Intl.NumberFormat("es-UY", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const money = (value: number) => "$ " + currency.format(value);
const number = (value: number) => currency.format(value);
const valid = (value: string, min: number, max: number) =>
  value.trim() !== "" && Number.isFinite(Number(value)) && Number(value) >= min && Number(value) <= max;

const inputClass = "w-full rounded-xl border border-white/15 bg-[#071014] px-3 py-3 text-base text-white outline-none focus:border-neon-mint focus:ring-1 focus:ring-neon-mint";
const panel = "rounded-2xl border border-white/10 bg-[#101f22] p-5 sm:p-7 shadow-lg shadow-black/20";

function currentPeriod(): Period {
  const month = Number(new Intl.DateTimeFormat("en-US", { month: "numeric", timeZone: "America/Montevideo" }).format(new Date()));
  return month <= 3 ? "enero-marzo" : "abril-diciembre";
}
const subscribeToDate = (callback: () => void) => {
  const timer = window.setInterval(callback, 60_000);
  return () => window.clearInterval(timer);
};
const serverPeriod = (): Period => "enero-marzo";

export function ChargeCalculator() {
  const [profile, setProfile] = useState<Profile>("particular");
  const [uteCard, setUteCard] = useState(true);
  const [selectedPeriod, setPeriod] = useState<Period | null>(null);
  const defaultPeriod = useSyncExternalStore(subscribeToDate, currentPeriod, serverPeriod);
  const period = selectedPeriod ?? defaultPeriod;
  const [mode, setMode] = useState<"bateria" | "kwh">("bateria");
  const [capacity, setCapacity] = useState("38");
  const [initial, setInitial] = useState("20");
  const [final, setFinal] = useState("79");
  const [metered, setMetered] = useState("20");
  const [idle, setIdle] = useState("0");

  const inputValid =
    valid(final, 0, 100) && valid(idle, 0, 10080) &&
    (mode === "bateria"
      ? valid(capacity, 1, 500) && valid(initial, 0, 99) && Number(final) > Number(initial)
      : valid(metered, 0.01, 500));
  const kWh = mode === "bateria" ? Number(capacity) * (Number(final) - Number(initial)) / 100 : Number(metered);
  const result = inputValid ? estimateCharge({
    kWh,
    finalPercent: Number(final),
    idleMinutes: Number(idle),
    profile,
    uteCard,
    period,
  }) : null;

  return (
    <section className="mx-auto max-w-6xl px-4 pb-20 pt-12 sm:px-8 sm:pt-20">
      <div className="mb-8 max-w-3xl sm:mb-12">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-neon-mint/30 bg-neon-mint/10 px-3 py-1.5 text-xs font-bold uppercase tracking-widest text-neon-mint">
          <Zap size={15} aria-hidden="true" /> Herramienta gratuita de BPR
        </div>
        <h1 className="text-3xl font-bold leading-tight sm:text-5xl">Calculadora de carga <span className="text-neon-mint">eléctrica</span></h1>
        <p className="mt-4 text-base text-slate-300 sm:text-lg">Estimá al instante cuánto vas a pagar en un cargador rápido de UTE, con los beneficios que correspondan a tu vehículo.</p>
        <p className="mt-3 text-sm text-slate-400">Uruguay · Corriente continua (DC) · Precios 2027 con IVA incluido</p>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[1.12fr_1fr]">
        <div className={panel}>
          <h2 className="mb-5 flex items-center gap-2 text-xl font-bold"><BatteryCharging size={23} className="text-neon-mint" aria-hidden="true" /> Datos de la carga</h2>
          <fieldset className="mb-5">
            <legend className="mb-2 text-sm font-semibold text-slate-200">Tipo de usuario</legend>
            <div className="grid grid-cols-3 gap-2">
              {(["particular", "taxi", "aplicaciones"] as const).map((value) => (
                <label key={value} className={`flex cursor-pointer items-center justify-center rounded-xl border p-2.5 text-center text-sm font-semibold transition-colors focus-within:ring-2 focus-within:ring-neon-mint ${profile === value ? "border-neon-mint bg-neon-mint/10 text-neon-mint" : "border-white/15 text-slate-300"}`}>
                  <input className="sr-only" type="radio" name="profile" value={value} checked={profile === value} onChange={() => setProfile(value)} />
                  {value === "particular" ? "Particular" : value === "taxi" ? "Taxi" : "Uber / Cabify"}
                </label>
              ))}
            </div>
          </fieldset>
          {profile !== "particular" && (
            <div className="mb-5 space-y-3 rounded-xl border border-white/10 bg-black/20 p-3">
              <label className="flex cursor-pointer items-center gap-3 text-sm text-slate-200">
                <input type="checkbox" checked={uteCard} onChange={(e) => setUteCard(e.target.checked)} className="h-5 w-5 shrink-0 accent-neon-mint" />
                Tarjeta UTE con beneficio habilitado
              </label>
              {profile === "aplicaciones" && (
                <label className="block text-sm font-semibold">Período de la carga
                  <select className={inputClass + " mt-2"} value={period} onChange={(e) => setPeriod(e.target.value as Period)}>
                    <option value="enero-marzo">Enero a marzo 2027</option>
                    <option value="abril-diciembre">Abril a diciembre 2027</option>
                  </select>
                </label>
              )}
            </div>
          )}

          <fieldset className="mb-5">
            <legend className="mb-2 text-sm font-semibold text-slate-200">¿Cómo querés calcular?</legend>
            <div className="grid grid-cols-2 gap-2">
              {(["bateria","kwh"] as const).map((value) => (
                <label key={value} className={`cursor-pointer rounded-xl border p-3 text-center text-sm font-semibold focus-within:ring-2 focus-within:ring-neon-mint ${mode === value ? "border-neon-mint bg-neon-mint/10 text-neon-mint" : "border-white/15 text-slate-300"}`}>
                  <input className="sr-only" type="radio" name="mode" value={value} checked={mode === value} onChange={() => setMode(value)} />
                  {value === "bateria" ? "Por batería (%)" : "Por kWh cargados"}
                </label>
              ))}
            </div>
          </fieldset>
          {mode === "bateria" ? (
            <div className="space-y-4">
              <label className="block text-sm font-semibold">Capacidad útil de la batería (kWh)
                <input className={inputClass + " mt-2"} type="number" min="1" max="500" step="0.1" inputMode="decimal" value={capacity} onChange={(e) => setCapacity(e.target.value)} />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block text-sm font-semibold">Batería inicial (%)
                  <input className={inputClass + " mt-2"} type="number" min="0" max="99" step="1" inputMode="numeric" value={initial} onChange={(e) => setInitial(e.target.value)} />
                </label>
                <label className="block text-sm font-semibold">Batería final (%)
                  <input className={inputClass + " mt-2"} type="number" min="1" max="100" step="1" inputMode="numeric" value={final} onChange={(e) => setFinal(e.target.value)} />
                </label>
              </div>
              {inputValid && <div className="overflow-hidden rounded-full bg-white/10" aria-hidden="true">
                <div className="h-3 rounded-full bg-neon-mint transition-[width] duration-200 motion-reduce:transition-none" style={{ width: final + "%" }} />
              </div>}
              <p className="text-xs leading-relaxed text-slate-400">La energía estimada por porcentaje no incluye pérdidas durante la carga.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-sm font-semibold">Energía cargada (kWh)
                <input className={inputClass + " mt-2"} type="number" min="0.01" max="500" step="0.01" inputMode="decimal" value={metered} onChange={(e) => setMetered(e.target.value)} />
              </label>
              <label className="block text-sm font-semibold">Batería final (%)
                <input className={inputClass + " mt-2"} type="number" min="0" max="100" step="1" inputMode="numeric" value={final} onChange={(e) => setFinal(e.target.value)} />
              </label>
            </div>
          )}
          <label className="mt-5 block text-sm font-semibold"><Clock3 size={16} className="mr-1 inline text-slate-400" aria-hidden="true" /> Minutos conectado sin cargar
            <input className={inputClass + " mt-2"} type="number" min="0" max="10080" step="1" inputMode="numeric" value={idle} onChange={(e) => setIdle(e.target.value)} />
          </label>
          <p className="mt-2 text-xs text-slate-400">Los primeros 10 minutos no se cobran.</p>
          {!inputValid && <p role="alert" className="mt-4 rounded-lg border border-amber-400/30 p-3 text-sm text-amber-200">Ingresá valores válidos. Si calculás por batería, el porcentaje final debe ser superior al inicial.</p>}
        </div>

        <aside className={panel + " lg:sticky lg:top-28"} aria-live="polite" aria-atomic="true">
          <div className="text-sm font-bold uppercase tracking-wider text-slate-400">Total estimado con IVA</div>
          <div data-testid="total" className="my-3 break-words text-4xl font-bold tracking-tight text-neon-mint sm:text-5xl">{result ? money(result.total) : "—"}</div>
          <p className="text-sm text-slate-300">Pesos uruguayos · {result ? number(kWh) : "—"} kWh</p>
          {result && (
            <>
              <dl className="my-6 divide-y divide-white/10 border-y border-white/10 text-sm">
                <div className="flex justify-between gap-3 py-3"><dt>Consumo de energía {result.energyDiscount > 0 && <span className="text-neon-mint">(-40%)</span>}</dt><dd className="whitespace-nowrap font-semibold">{money(result.energy)}</dd></div>
                <div className="flex justify-between gap-3 py-3"><dt>Cargo base {result.baseDiscount > 0 && <span className="text-neon-mint">(-{result.baseDiscount * 100}%)</span>}</dt><dd className="whitespace-nowrap font-semibold">{money(result.base)}</dd></div>
                <div className="flex justify-between gap-3 py-3"><dt>Tiempo sin cargar ({result.billableIdleMinutes} min)</dt><dd className="whitespace-nowrap font-semibold">{money(result.idle)}</dd></div>
              </dl>
              <div className="rounded-xl border border-neon-mint/20 bg-neon-mint/10 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-neon-mint">Ahorrás frente al precio sin descuentos</p>
                <p className="mt-1 text-2xl font-bold text-white">{money(result.savings)}</p>
              </div>
            </>
          )}
          <p className="mt-5 flex items-start gap-2 text-xs leading-relaxed text-slate-400"><Info size={16} className="mt-0.5 shrink-0" aria-hidden="true" /> Estimación con tarifas redondeadas publicadas por UTE. No consulta tu sesión de carga ni verifica la elegibilidad de tu tarjeta. El importe real puede variar.</p>
        </aside>
      </div>

      <div className="mt-6 rounded-2xl border border-white/10 bg-black/15 p-5 sm:p-7">
        <h2 className="text-xl font-bold">Tarifas de referencia y beneficios</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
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
