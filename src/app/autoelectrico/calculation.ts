export const tariff = {
  base: 139,
  energy: 15.4,
  idle: 15.5,
  freeIdleMinutes: 10,
} as const;

export function chargeDiscounts(profile: "particular" | "profesional", finalBattery: number) {
  return profile === "profesional"
    ? { energyDiscount: 0.4, baseDiscount: 1 }
    : { energyDiscount: 0, baseDiscount: finalBattery < 80 ? 0.5 : 0 };
}

export function estimateCharge({
  kWh,
  idleCharge,
  energyDiscount,
  baseDiscount,
}: {
  kWh: number;
  idleCharge: number;
  energyDiscount: number;
  baseDiscount: number;
}) {
  const energy = kWh * tariff.energy * (1 - energyDiscount);
  const base = tariff.base * (1 - baseDiscount);
  const idle = idleCharge;
  const billableIdleMinutes = idle / tariff.idle;
  const totalIdleMinutes = idle > 0 ? billableIdleMinutes + tariff.freeIdleMinutes : null;
  const total = energy + base + idle;
  const savings = kWh * tariff.energy + tariff.base + idle - total;

  return { energy, base, idle, total, savings, baseDiscount, energyDiscount, billableIdleMinutes, totalIdleMinutes };
}
