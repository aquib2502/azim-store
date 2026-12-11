import HomeSections from "@/components/sections/HomeSections";
import { apiGet } from "@/lib/api";
import type { PublicSection } from "@/lib/types";

export default async function Home() {
  const sections = await apiGet<PublicSection[]>("/store/home");
  return <HomeSections sections={sections} />;
}
