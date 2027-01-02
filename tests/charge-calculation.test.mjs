import { test } from "node:test";
import assert from "node:assert/strict";
import { estimateCharge } from "../src/app/autoelectrico/calculation.ts";

const base = { kWh: 20, finalPercent: 79, idleMinutes: 0, profile: "particular", uteCard: true, period: "enero-marzo" };
const calc = (changes = {}) => estimateCharge({ ...base, ...changes });
const rounded = n => Math.round(n * 100) / 100;

test("particular: base 50% antes del 80%, sin IVA adicional", () => {
  assert.equal(calc().total, 377.5);
  assert.equal(calc({ finalPercent: 80 }).total, 447);
});

test("beneficio profesional requiere tarjeta UTE habilitada", () => {
  assert.equal(rounded(calc({ profile: "aplicaciones", finalPercent: 95 }).total), 184.8);
  assert.equal(calc({ profile: "taxi", uteCard: false }).total, 377.5);
});

test("desde abril el cargo base de apps depende del 80%", () => {
  const profile = "aplicaciones", period = "abril-diciembre";
  assert.equal(calc({ profile, period, finalPercent: 80 }).base, 0);
  assert.equal(calc({ profile, period, finalPercent: 81 }).base, 139);
  assert.equal(calc({ profile: "taxi", period, finalPercent: 100 }).base, 0);
});

test("tolerancia de conexión sin carga de diez minutos", () => {
  assert.equal(calc({ idleMinutes: 10 }).idle, 0);
  assert.equal(calc({ idleMinutes: 12 }).idle, 31);
});
