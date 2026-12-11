"use client";

import { ArrowLeft, Check } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { audienceOptions, needOptions, purposeOptions, recommend, type Answers, type Recommendation } from "@/lib/recommend";
import { useLazyGetRecommendationPoolQuery } from "@/store/store-api";
import RecommendationResults from "./RecommendationResults";

const steps = [
  { key: "need", question: "What are you looking for?", options: needOptions },
  { key: "audience", question: "Who are you shopping for?", options: audienceOptions },
  { key: "purpose", question: "What is the purpose?", options: purposeOptions },
] as const;

const stepNames = ["Product", "For whom", "Purpose"];
const pad = (n: number) => String(n).padStart(2, "0");

export default function RecommendationWizard() {
  const preset = useSearchParams().get("need");
  const initial = needOptions.find((o) => o.value === preset)?.value;
  const [answers, setAnswers] = useState<Partial<Answers>>(initial ? { need: initial } : {});
  const [step, setStep] = useState(initial ? 1 : 0);
  const [results, setResults] = useState<Recommendation[] | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const timer = useRef<number>(undefined);
  const [getPool] = useLazyGetRecommendationPoolQuery();
  // Which request may still show its matches: going back disowns the one in flight.
  const request = useRef(0);

  // Move focus to the new question or results after the user navigates.
  useEffect(() => {
    if (moved.current) heading.current?.focus();
  }, [step, results]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const current = steps[step];
  const selected = answers[current.key];

  async function advance(a: Partial<Answers>) {
    moved.current = true;
    if (step < steps.length - 1) return setStep(step + 1);
    setStatus("loading");
    const mine = ++request.current;
    try {
      // Asked for each time, so nothing that has since sold out is recommended.
      const pool = await getPool().unwrap();
      if (mine !== request.current) return;
      setResults(recommend(a as Answers, pool));
      setStatus("idle");
    } catch {
      if (mine === request.current) setStatus("error");
    }
  }

  // Picking an option is the whole action: it is marked, then the next question (or the matches) follows.
  function choose(value: string) {
    if (status === "loading") return;
    const next = { ...answers, [current.key]: value } as Partial<Answers>;
    setAnswers(next);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => advance(next), 260);
  }

  function restart() {
    moved.current = true;
    setAnswers({});
    setStep(0);
    setResults(null);
  }

  if (results) {
    const summary = steps.map((s) => s.options.find((o) => o.value === answers[s.key])?.label);
    return (
      <RecommendationResults
        ref={heading}
        results={results}
        summary={summary.join(", ")}
        onRestart={restart}
        onBack={() => { moved.current = true; setResults(null); }}
      />
    );
  }

  return (
    <div className="relative mx-auto max-w-3xl rounded-[4px] border border-line bg-paper/90 p-5 shadow-[0_24px_48px_-32px_rgb(29_32_28/0.5)] backdrop-blur-[2px] sm:px-10 sm:py-8">
      {/* Brass corner ticks */}
      {["top-2 left-2 border-t border-l", "top-2 right-2 border-t border-r", "bottom-2 left-2 border-b border-l", "right-2 bottom-2 border-r border-b"].map((c) => (
        <span key={c} aria-hidden className={`absolute size-3 border-brass/60 ${c}`} />
      ))}

      {/* Progress: three named steps */}
      <ol className="grid grid-cols-3 gap-3" aria-label={`Step ${step + 1} of ${steps.length}`}>
        {stepNames.map((name, i) => (
          <li key={name} aria-current={i === step ? "step" : undefined}>
            <span className={`block h-0.5 transition-colors duration-300 ${i <= step ? "bg-olive" : "bg-sand"}`} />
            <span className={`mt-2 flex items-center gap-2 text-sm font-medium ${i === step ? "text-ink" : i < step ? "text-olive" : "text-muted"}`}>
              <span className="font-mono text-xs tabular-nums">{pad(i + 1)}</span>
              <span className="hidden sm:inline">{name}</span>
              {i < step && <Check aria-hidden className="size-3.5" strokeWidth={2} />}
            </span>
          </li>
        ))}
      </ol>

      <h2 ref={heading} id="question" tabIndex={-1} className="mt-6 mb-1 text-2xl outline-none sm:text-3xl">{current.question}</h2>
      <p className="mb-4 text-sm text-muted sm:text-base">Choose one. We move on as soon as you pick.</p>

      <div role="group" aria-labelledby="question" className="grid gap-2 sm:grid-cols-2 sm:gap-3">
        {current.options.map((o, i) => {
          const on = selected === o.value;
          return (
            <button
              key={o.value}
              type="button"
              aria-pressed={on}
              disabled={status === "loading"}
              onClick={() => choose(o.value)}
              className={`group flex min-h-14 cursor-pointer items-center gap-4 rounded-[4px] border px-4 py-2 text-left font-medium transition-[background-color,border-color,color,transform] duration-200 active:translate-y-px disabled:cursor-wait ${
                on ? "border-olive-deep bg-olive-deep text-ivory" : "border-line bg-paper hover:border-olive hover:bg-wash"
              }`}
            >
              <span className={`grid size-8 shrink-0 place-items-center rounded-[2px] font-mono text-xs tabular-nums transition-colors duration-200 ${on ? "bg-ivory/15 text-ivory" : "bg-sand text-muted group-hover:bg-olive group-hover:text-ivory"}`}>
                {on ? <Check aria-hidden className="size-4" strokeWidth={2} /> : pad(i + 1)}
              </span>
              <span className="flex-1 leading-snug">{o.label}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex min-h-11 items-center justify-between gap-3">
        <button
          type="button"
          className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-[0.9375rem] font-medium text-muted transition-colors hover:text-ink disabled:invisible"
          disabled={step === 0}
          onClick={() => {
            moved.current = true;
            window.clearTimeout(timer.current);
            request.current++;
            setStatus("idle");
            setStep(step - 1);
          }}
        >
          <ArrowLeft className="size-4" aria-hidden /> Back
        </button>
        <p role={status === "error" ? "alert" : "status"} className={`text-sm font-medium ${status === "error" ? "text-red-800" : "text-olive"}`}>
          {status === "loading" ? "Matching…" : status === "error" ? "Could not load. Pick an option to retry." : ""}
        </p>
      </div>
    </div>
  );
}
