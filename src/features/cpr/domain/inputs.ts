export function parseDecimal(value: string, precision: 1 | 2): number | undefined {
  const normalized = value.trim().replace(',', '.');
  const pattern = precision === 1 ? /^\d+(?:\.\d{0,1})?$/ : /^\d+(?:\.\d{0,2})?$/;
  if (!pattern.test(normalized)) return undefined;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : undefined;
}

export function appendTap(previous: readonly number[], now: number, windowMs: number) {
  if ((previous.at(-1) ?? -Infinity) >= now) return previous;
  return [...previous.filter((time) => now - time <= windowMs), now].slice(-20);
}

export function tapRate(taps: readonly number[]) {
  const first = taps[0];
  const last = taps.at(-1);
  if (first === undefined || last === undefined || last <= first || taps.length < 2)
    return undefined;
  return Math.round((60_000 * (taps.length - 1)) / (last - first));
}
