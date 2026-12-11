import type { ReactNode } from "react";
import type { PublicSection } from "@/lib/types";
import CategorySection from "./CategorySection";
import CollectionBanner from "./CollectionBanner";
import FeaturePoints from "./FeaturePoints";
import HeroSection from "./HeroSection";
import ProductRowSection from "./ProductRowSection";
import PromoRows from "./PromoRows";
import RecommendTeaser from "./RecommendTeaser";

/** Banners and promo rows share this background; neighbours share one band. */
export function WashBand({ children }: { children: ReactNode }) {
  return (
    <section className="bg-wash py-16 wrap-anywhere sm:py-24">
      <div className="wrap">{children}</div>
    </section>
  );
}

export const onWash = ({ type }: PublicSection) => type === "collection_banner" || type === "promo_rows";

/** The inside of a section that goes on the wash band. */
export function WashContent({ section }: { section: PublicSection }) {
  if (section.type === "collection_banner") return <CollectionBanner content={section.content} />;
  if (section.type === "promo_rows") return <PromoRows content={section.content} />;
  return null;
}

/** One home section. `anchor` is the id a "#…" link in the CMS can point at. */
export default function SectionRenderer({ section, anchor }: { section: PublicSection; anchor?: string }) {
  switch (section.type) {
    case "hero":
      return section.content.products.length ? <HeroSection content={section.content} /> : null;
    case "category_tiles":
      return <CategorySection content={section.content} anchor={anchor} />;
    case "product_row":
      return <ProductRowSection content={section.content} />;
    case "collection_banner":
    case "promo_rows":
      return (
        <WashBand>
          <WashContent section={section} />
        </WashBand>
      );
    case "recommend_teaser":
      return <RecommendTeaser {...section.content} />;
    case "feature_points":
      return <FeaturePoints content={section.content} />;
    default:
      // A type this build does not know yet.
      return null;
  }
}
