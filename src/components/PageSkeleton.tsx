// Placeholders in the shape of a heading over a row of product tiles, which is what most pages open with.
export default function PageSkeleton() {
  return (
    <div className="wrap min-h-[70dvh] py-12" role="status">
      <span className="sr-only">Loading</span>
      <div aria-hidden className="motion-safe:animate-pulse">
        <div className="h-9 w-64 max-w-full rounded-[4px] bg-sand" />
        <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i}>
              <div className="aspect-[4/5] bg-wash" />
              <div className="mt-3 h-4 w-3/4 rounded-[2px] bg-sand" />
              <div className="mt-2 h-4 w-1/3 rounded-[2px] bg-sand" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
