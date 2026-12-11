import Link from "next/link";
import type { ComponentProps } from "react";

/**
 * A link the owner typed in the CMS: a store path, "#anchor", "https://", "tel:" or "mailto:".
 * Only store paths are routed by Next; web addresses open in a new tab.
 */
export default function CmsLink({ href, ...props }: Omit<ComponentProps<"a">, "href"> & { href: string }) {
  if (href.startsWith("/")) return <Link href={href} {...props} />;
  const outside = href.startsWith("https://") ? { target: "_blank", rel: "noopener noreferrer" } : {};
  return <a href={href} {...outside} {...props} />;
}
