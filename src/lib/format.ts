const millions = new Intl.NumberFormat("en-AU", { maximumFractionDigits: 2 });
const whole = new Intl.NumberFormat("en-AU", { maximumFractionDigits: 2 });

/** The figure alone, for markup that wraps it in "$" and "m": 161.05 → "161.05". */
export function millionsFigure(valueM: number): string {
  return millions.format(valueM);
}

/** 45 → "$45m", 48.75 → "$48.75m". */
export function formatMillions(valueM: number): string {
  return `$${millionsFigure(valueM)}m`;
}

/** Plain number for a count-up target, without grouping: 161.05 → "161.05". */
export function countTarget(value: number): string {
  return String(Math.round(value * 100) / 100);
}

/** 2251 m² → "2,251 m²"; 74.21 ha → "74.21 ha". */
export function formatLand(land: { value: number; unit: "m2" | "ha" }): string {
  return `${whole.format(land.value)} ${land.unit === "m2" ? "m²" : "ha"}`;
}

/** Two-digit index: 3 → "03". */
export function pad2(n: number): string {
  return String(n).padStart(2, "0");
}
