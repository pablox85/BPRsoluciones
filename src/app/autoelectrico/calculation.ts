export const tariff = {
  base: 139,
  energy: 15.4,
  idle: 15.5,
  freeIdleMinutes: 10,
} as const;

export type Profile = "particular" | "taxi" | "aplicaciones";
export type Period = "enero-marzo" | "abril-diciembre";

export function estimateCharge({
  kWh,
  finalPercent,
  idleMinutes,
  profile,
  uteCard,
  period,
}: {
  kWh: number;
  finalPercent: number;
  idleMinutes: number;
  profile: Profile;
  uteCard: boolean;
  period: Period;
}) {
  const eligible = profile !== "particular" && uteCard;
  const energyDiscount = eligible ? 0.4 : 0;
  const baseDiscount =
    eligible &&
    (profile === "taxi" || period === "enero-marzo" || finalPercent <= 80)
      ? 1
      : finalPercent < 80
        ? 0.5
        : 0;
  const energy = kWh * tariff.energy * (1 - energyDiscount);
  const base = tariff.base * (1 - baseDiscount);
  const billableIdleMinutes = Math.max(0, idleMinutes - tariff.freeIdleMinutes);
  const idle = billableIdleMinutes * tariff.idle;
  const total = energy + base + idle;
  const savings = kWh * tariff.energy + tariff.base + idle - total;

  return { energy, base, idle, total, savings, baseDiscount, energyDiscount, billableIdleMinutes };
}
