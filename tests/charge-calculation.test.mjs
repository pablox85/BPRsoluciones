import { test } from "node:test";
import assert from "node:assert/strict";
import { estimateCharge, chargeDiscounts } from "../src/app/autoelectrico/calculation.ts";

const initial = { kWh: 20, idleCharge: 0, energyDiscount: 0, baseDiscount: 0 };
const calc = (changes = {}) => estimateCharge({ ...initial, ...changes });
const rounded = n => Math.round(n * 100) / 100;

test("sin descuentos: no añade IVA ni bonificaciones automáticas", () => {
  assert.equal(calc().total, 447);
});

test("descuentos de energía y cargo base son independientes", () => {
  assert.equal(calc({ baseDiscount: 0.5 }).total, 377.5);
  assert.equal(rounded(calc({ energyDiscount: 0.4, baseDiscount: 1 }).total), 184.8);
  assert.equal(rounded(calc({ energyDiscount: 0.4, baseDiscount: 0 }).total), 323.8);
});

test("porcentajes arbitrarios permiten comprobar cualquier factura", () => {
  assert.equal(rounded(calc({ energyDiscount: 0.25, baseDiscount: 0.15 }).total), 349.15);
  assert.equal(calc({ energyDiscount: 1, baseDiscount: 1 }).total, 0);
});

test("tolerancia de conexión sin carga de diez minutos", () => {
  assert.equal(calc({ idleCharge: 0 }).billableIdleMinutes, 0);
  assert.equal(calc({ idleCharge: 0 }).totalIdleMinutes, null);
  assert.equal(calc({ idleCharge: 31 }).idle, 31);
  assert.equal(calc({ idleCharge: 31 }).billableIdleMinutes, 2);
  assert.equal(calc({ idleCharge: 31 }).totalIdleMinutes, 12);
  assert.equal(calc({ idleCharge: 31 }).total, 478);
  assert.equal(calc({ idleCharge: 7.75 }).totalIdleMinutes, 10.5);
});

test("particulares: 50% del cargo base solo por debajo del 80%", () => {
  assert.equal(calc({ ...chargeDiscounts("particular", 79) }).total, 377.5);
  assert.equal(calc({ ...chargeDiscounts("particular", 80) }).total, 447);
  assert.equal(calc({ ...chargeDiscounts("particular", 100) }).total, 447);
});

test("Uber, Cabify y Taxi: 100% cargo base y 40% energía", () => {
  for (const finalBattery of [79, 80, 100]) {
    assert.equal(rounded(calc(chargeDiscounts("profesional", finalBattery)).total), 184.8);
  }
});
