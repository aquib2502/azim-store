import { formatPaise, percentOff } from "@/lib/money";

type Props = {
  pricePaise: number | null;
  salePricePaise: number | null;
  hasPriceRange: boolean;
  /** The size of the product page's price. */
  large?: boolean;
};

/** What is paid, with the regular price struck through and the saving when it is on sale. */
export default function Price({ pricePaise, salePricePaise, hasPriceRange, large }: Props) {
  const paid = salePricePaise ?? pricePaise;
  if (paid === null) return <p className={`text-muted ${large ? "text-lg" : "text-sm"}`}>{formatPaise(null)}</p>;
  const off = percentOff(pricePaise, salePricePaise);
  const was = salePricePaise !== null && pricePaise !== null && salePricePaise < pricePaise ? pricePaise : null;
  const aside = large ? "text-base" : "text-sm";
  return (
    <p className={`flex flex-wrap items-baseline tabular-nums ${large ? "gap-x-3" : "gap-x-2"}`}>
      <span className={`font-semibold ${large ? "text-2xl" : ""}`}>
        {hasPriceRange && "From "}
        {was !== null && <span className="sr-only">Sale price </span>}
        {formatPaise(paid)}
      </span>
      {was !== null && (
        <span className={`${aside} text-muted`}>
          <span className="sr-only">Regular price </span>
          <s>{formatPaise(was)}</s>
        </span>
      )}
      {off > 0 && <span className={`${aside} font-medium text-olive`}>{off}% off</span>}
    </p>
  );
}
