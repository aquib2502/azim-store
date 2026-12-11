import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { siteUrl } from "@/lib/api-url";

export default async function robots(): Promise<MetadataRoute.Robots> {
  // Per request, so SITE_URL is the running server's and not the one present at build time.
  await connection();
  return { rules: { userAgent: "*", allow: "/", disallow: "/api/" }, sitemap: `${siteUrl()}/sitemap.xml` };
}
