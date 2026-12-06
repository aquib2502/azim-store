import CategorySection from "@/components/CategorySection";
import CollectionsSection from "@/components/CollectionsSection";
import FeaturedProducts from "@/components/FeaturedProducts";
import HeroSection from "@/components/HeroSection";
import RecommendTeaser from "@/components/RecommendTeaser";
import WhyShop from "@/components/WhyShop";

export default function Home() {
  return (
    <>
      <HeroSection />
      <CategorySection />
      <FeaturedProducts />
      <CollectionsSection />
      <RecommendTeaser />
      <WhyShop />
    </>
  );
}
