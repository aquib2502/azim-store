/** Rupees with Indian grouping; paise are shown only when there are some. */
export function formatPaise(paise: number | null): string {
  if (paise === null) return "Price on request";
  const digits = paise % 100 === 0 ? 0 : 2;
  return `₹${(paise / 100).toLocaleString("en-IN", { minimumFractionDigits: digits, maximumFractionDigits: digits })}`;
}
