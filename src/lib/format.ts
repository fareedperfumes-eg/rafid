const cache = new Map<number, Intl.NumberFormat>();

/** Engineering display: latin digits, fixed decimals, thousands separators. */
export function formatNum(value: number, digits = 3): string {
  if (!Number.isFinite(value)) return "—";
  let formatter = cache.get(digits);
  if (!formatter) {
    formatter = new Intl.NumberFormat("en-US", {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    });
    cache.set(digits, formatter);
  }
  return formatter.format(value);
}

export function formatPercent(part: number, total: number): string {
  if (total <= 0) return "0%";
  return `${Math.round((part / total) * 100)}%`;
}
