import "server-only";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { apiUrl } from "./api-url";

const TIMEOUT_MS = 8000;

/**
 * Reads a public endpoint from a server component. `path` starts at /api/v1: "/store/home".
 * - `revalidate`: seconds the answer may be reused (default 60). `false` never caches it: use that for
 *   the product page and anything else that must be current.
 * - A 404 shows the not-found page; any other failure throws, which shows error.tsx.
 * - Nothing is fetched while the app is built: the caller is rendered per request.
 * Encode anything from the URL that you put in `path`; a path that leaves /store is a 404.
 */
export async function apiGet<T>(path: string, { revalidate = 60 }: { revalidate?: number | false } = {}): Promise<T> {
  await connection();

  const url = new URL(`${apiUrl()}/api/v1${path}`);
  if (!url.pathname.startsWith(new URL(`${apiUrl()}/api/v1/store/`).pathname)) notFound();

  // Server only. It lifts the rate limit for this server, which renders every visitor's pages.
  const key = process.env.INTERNAL_API_KEY;
  const response = await fetch(url.href, {
    headers: key ? { "x-internal-key": key } : {},
    signal: AbortSignal.timeout(TIMEOUT_MS),
    ...(revalidate === false ? { cache: "no-store" as const } : { next: { revalidate } }),
  });

  if (response.status === 404) notFound();
  if (!response.ok) throw new Error(`API ${response.status} for ${path}`);
  return (await response.json()) as T;
}
