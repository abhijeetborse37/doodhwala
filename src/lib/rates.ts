export type MilkType = "cow" | "buffalo" | "both";

export function resolveDefaultRate(
  milkType: MilkType,
  defaultCowRate: string | number,
  defaultBuffaloRate: string | number
): number {
  const cow = Number(defaultCowRate) || 60;
  const buffalo = Number(defaultBuffaloRate) || 75;
  return milkType === "cow" ? cow : buffalo;
}

export function resolveEffectiveRate(
  customRate: string | number | null | undefined,
  milkType: MilkType,
  defaultCowRate: string | number,
  defaultBuffaloRate: string | number
): number {
  if (customRate !== null && customRate !== undefined && customRate !== "") {
    const parsed = Number(customRate);
    if (Number.isFinite(parsed) && parsed > 0) {
      return parsed;
    }
  }
  return resolveDefaultRate(milkType, defaultCowRate, defaultBuffaloRate);
}
