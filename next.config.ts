import type { NextConfig } from "next";
import { apiUrl } from "./src/lib/api-url";

const nextConfig: NextConfig = {
  // For the Docker image: .next/standalone holds the server and only the files it needs. Not set
  // otherwise, because `next start` (npm start) does not serve a standalone build.
  output: process.env.NEXT_OUTPUT === "standalone" ? "standalone" : undefined,
  poweredByHeader: false,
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
