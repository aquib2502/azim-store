"use client";

import { ArrowLeft, RotateCcw } from "lucide-react";
import Link from "next/link";
import type { Ref } from "react";
import type { Recommendation } from "@/lib/recommend";
import ProductCard from "./product/ProductCard";

interface Props {
  results: Recommendation[];
  summary: string;
  onRestart: () => void;
  onBack: () => void;
  ref?: Ref<HTMLHeadingElement>;
}

export default function RecommendationResults({ results, summary, onRestart, onBack, ref }: Props) {
  return (
    <section className="text-center">
      <h2 ref={ref} tabIndex={-1} className="h-section outline-none">Recommended for you</h2>
      <p className="mt-3 text-muted">Based on: {summary}.</p>
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        <button type="button" className="btn btn-secondary" onClick={onBack}><ArrowLeft className="size-4" aria-hidden /> Change last answer</button>
        <button type="button" className="btn btn-primary" onClick={onRestart}><RotateCcw className="size-4" aria-hidden /> Start again</button>
      </div>
      {results.length ? (
        <ul className="mt-10 grid grid-cols-2 text-left gap-x-3 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
          {results.map(({ product, reason }) => (
            <li key={product.id} className="rounded-[4px] bg-paper p-2 sm:p-3"><ProductCard product={product} note={reason} /></li>
          ))}
        </ul>
      ) : (
        <p className="mt-10">Nothing matches yet. <Link href="/products" className="text-link">Browse all products</Link></p>
      )}
    </section>
  );
}
