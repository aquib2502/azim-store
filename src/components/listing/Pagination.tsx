import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";

const box = "grid h-11 min-w-11 place-items-center rounded-[4px] border border-line px-3 font-medium tabular-nums";
const linkBox = `${box} transition-colors hover:border-ink`;

/** The first, the last and the pages beside the current one; null marks a gap. */
function numbers(page: number, last: number): (number | null)[] {
  const shown = [...new Set([1, page - 1, page, page + 1, last])].filter((n) => n >= 1 && n <= last).sort((a, b) => a - b);
  return shown.flatMap((n, i) => (i > 0 && n - shown[i - 1] > 1 ? [null, n] : [n]));
}

function Step({ to, label, hrefFor, children }: { to: number | null; label: string; hrefFor: (page: number) => string; children: React.ReactNode }) {
  if (to === null) {
    return (
      <span aria-hidden className={`${box} text-muted opacity-40`}>{children}</span>
    );
  }
  return (
    <Link href={hrefFor(to)} aria-label={label} className={linkBox}>{children}</Link>
  );
}

export default function Pagination({ page, last, hrefFor }: { page: number; last: number; hrefFor: (page: number) => string }) {
  if (last <= 1) return null;
  return (
    <nav aria-label="Pages" className="mt-12 flex items-center justify-center gap-2">
      <Step to={page > 1 ? page - 1 : null} label="Previous page" hrefFor={hrefFor}>
        <ChevronLeft aria-hidden className="size-5" strokeWidth={1.5} />
      </Step>
      {/* A phone has no room for the numbers. */}
      <p className="px-3 tabular-nums sm:hidden">Page {page} of {last}</p>
      <ul className="hidden items-center gap-2 sm:flex">
        {numbers(page, last).map((n, i) => (
          <li key={n ?? `gap-${i}`}>
            {n === null ? (
              <span className="px-1 text-muted">…</span>
            ) : (
              <Link
                href={hrefFor(n)}
                aria-label={`Page ${n}`}
                aria-current={n === page ? "page" : undefined}
                className={`${linkBox} aria-[current=page]:border-olive aria-[current=page]:bg-olive aria-[current=page]:text-white`}
              >
                {n}
              </Link>
            )}
          </li>
        ))}
      </ul>
      <Step to={page < last ? page + 1 : null} label="Next page" hrefFor={hrefFor}>
        <ChevronRight aria-hidden className="size-5" strokeWidth={1.5} />
      </Step>
    </nav>
  );
}
