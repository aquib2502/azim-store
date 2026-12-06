import type { Metadata } from "next";
import { Suspense } from "react";
import Catalogue from "@/components/Catalogue";

export const metadata: Metadata = { title: "All products" };

function Skeleton() {
  return (
    <div className="wrap grid grid-cols-2 gap-3 py-8 sm:gap-6 lg:grid-cols-4" aria-busy="true" aria-label="Loading products">
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} className="aspect-[4/5] animate-pulse rounded-[4px] bg-wash" />
      ))}
    </div>
  );
}

export default function ProductsPage() {
  return (
    <>
      <div className="wrap py-8 sm:py-12">
        <h1 className="text-4xl sm:text-5xl">All products</h1>
        <p className="mt-3 max-w-2xl text-lg text-muted">Islamic books, prayer caps, miswak, attar and bakhoor</p>
      </div>
      <Suspense fallback={<Skeleton />}>
        <Catalogue />
      </Suspense>
    </>
  );
}
