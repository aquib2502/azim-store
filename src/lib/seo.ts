import "server-only";
import type { Metadata } from "next";
import { siteUrl } from "./api-url";
import { getShell } from "./shell";
import type { PublicCategory } from "./types";

type Page = {
  /** Left out on the home page, which keeps the site's own title. */
  title?: string;
  description?: string;
  /** The one address search engines should keep for this page, from the site root. */
  path: string;
  image?: { path: string; width: number; height: number; alt: string };
};

/**
 * A page's title, canonical address and link preview. Next replaces `openGraph` as a whole rather than
 * merging it with the layout's, so every page states all of it here.
 */
export async function pageMetadata({ title, description, path, image }: Page): Promise<Metadata> {
  const { shop } = await getShell();
  const url = `${siteUrl()}${path}`;
  return {
    ...(title && { title }),
    ...(description && { description }),
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      siteName: shop.shopName,
      url,
      ...(title && { title }),
      ...(description && { description }),
      ...(image && { images: [{ url: `${siteUrl()}${image.path}`, width: image.width, height: image.height, alt: image.alt }] }),
    },
  };
}

/** One category's title and preview, the same whether it is reached by its page or by an old listing link. */
export function categoryMetadata({ name, description, image }: PublicCategory, path: string): Promise<Metadata> {
  return pageMetadata({
    title: name,
    description: description || undefined,
    path,
    image: image ? { path: image.path, width: image.width, height: image.height, alt: image.alt || name } : undefined,
  });
}
