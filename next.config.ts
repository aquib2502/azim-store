import type { NextConfig } from "next";
import { apiUrl } from "./src/lib/api-url";

const nextConfig: NextConfig = {
  turbopack: {
    root: __dirname,
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
  // The browser only talks to this app. Only the public API and the uploaded images are passed on,
  // never the admin routes. API_URL is read when the app is built or `next dev` starts.
  async rewrites() {
    return [
      { source: "/api/v1/store/:path*", destination: `${apiUrl()}/api/v1/store/:path*` },
      { source: "/media/:path*", destination: `${apiUrl()}/media/:path*` },
    ];
  },
};

export default nextConfig;
