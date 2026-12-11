import type { Metadata } from "next";
import HomeSections from "@/components/sections/HomeSections";
import { apiGet } from "@/lib/api";
import { pageMetadata } from "@/lib/seo";
import type { PublicSection } from "@/lib/types";

export const generateMetadata = (): Promise<Metadata> => pageMetadata({ path: "/" });

export default async function Home() {
  const sections = await apiGet<PublicSection[]>("/store/home");
  return <HomeSections sections={sections} />;
}
