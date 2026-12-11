import type { Metadata } from "next";
import { Suspense } from "react";
import RecommendationWizard from "@/components/RecommendationWizard";
import { pageMetadata } from "@/lib/seo";

export const generateMetadata = (): Promise<Metadata> =>
  pageMetadata({ title: "AI product recommendation", description: "Three short questions to help you find the right product.", path: "/recommend" });

// A pointed-arch lattice in brass, drifting slowly. It fades out toward the edges so the form stays calm.
const LATTICE = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64" fill="none" stroke="#7a5c24" stroke-opacity="0.2" stroke-width="1"><path d="M0 32C16 32 32 16 32 0M64 32C48 32 32 16 32 0M0 32C16 32 32 48 32 64M64 32C48 32 32 48 32 64"/></svg>',
)}")`;

export default function RecommendPage() {
  return (
    <div className="relative isolate flex min-h-[calc(100dvh-73px)] flex-col justify-center overflow-hidden bg-wash">
      <div
        aria-hidden
        className="ai-drift pointer-events-none absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_90%_75%_at_50%_35%,black,transparent)]"
        style={{ backgroundImage: LATTICE, backgroundSize: "64px 64px" }}
      />
      <div aria-hidden className="ai-sweep pointer-events-none absolute inset-x-0 top-0 -z-10 h-px bg-gradient-to-r from-transparent via-olive/40 to-transparent" />
      <div className="wrap w-full py-5 sm:py-8">
        <div className="mx-auto mb-5 max-w-3xl">
          <h1 className="text-3xl sm:text-[2.5rem]">AI product recommendation</h1>
          <p className="mt-2 text-muted sm:text-lg">Three short questions to help you find the right product.</p>
        </div>
        <Suspense fallback={<div className="mx-auto h-96 max-w-3xl rounded-[4px] border border-line bg-paper" />}>
          <RecommendationWizard />
        </Suspense>
      </div>
    </div>
  );
}
