import { BookOpenCheck, Gift, LayoutGrid, MessageCircle, Package, Search, type LucideIcon } from "lucide-react";
import type { FeatureIcon, PublicSection } from "@/lib/types";

type Content = Extract<PublicSection, { type: "feature_points" }>["content"];

const ICONS: Record<FeatureIcon, LucideIcon> = {
  "layout-grid": LayoutGrid,
  search: Search,
  "book-open-check": BookOpenCheck,
  gift: Gift,
  package: Package,
  "message-circle": MessageCircle,
};

function columns(count: number) {
  if (count === 1) return "max-w-md";
  if (count === 2) return "md:grid-cols-2";
  if (count === 4) return "sm:grid-cols-2 lg:grid-cols-4";
  return "md:grid-cols-3";
}

export default function FeaturePoints({ content: { heading, points } }: { content: Content }) {
  return (
    <section className="border-t border-line py-16 wrap-anywhere sm:py-24">
      <div className="wrap">
        <h2 className="h-section">{heading}</h2>
        <ul className={`mt-10 grid gap-8 ${columns(points.length)}`}>
          {points.map(({ icon, title, text }, i) => {
            const Icon = ICONS[icon] ?? LayoutGrid;
            return (
              <li key={i} className="min-w-0">
                <Icon aria-hidden className="size-6 text-olive" strokeWidth={1.5} />
                <h3 className="mt-4 text-xl">{title}</h3>
                {text && <p className="mt-2 text-muted">{text}</p>}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
