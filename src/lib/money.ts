/** Rupees with Indian grouping; paise are shown only when there are some. */
export function formatPaise(paise: number | null): string {
  if (paise === null) return "Price on request";
  const digits = paise % 100 === 0 ? 0 : 2;
  return `₹${(paise / 100).toLocaleString("en-IN", { minimumFractionDigits: digits, maximumFractionDigits: digits })}`;
}

/** The whole percent a sale saves, never rounded up. 0 when there is nothing to show. */
export function percentOff(pricePaise: number | null, salePricePaise: number | null): number {
  if (pricePaise === null || salePricePaise === null || salePricePaise >= pricePaise) return 0;
  return Math.floor(((pricePaise - salePricePaise) * 100) / pricePaise);
}
