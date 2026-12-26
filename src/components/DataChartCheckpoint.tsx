"use client";

import { useState } from "react";
import { CheckCircle2, RotateCcw, XCircle } from "lucide-react";

const responses = [
  { label: "Library", count: 18 },
  { label: "Home", count: 14 },
  { label: "Study group", count: 10 },
];

const interpretations = [
  { id: "library", text: "The library was the most selected study method in this sample." },
  { id: "all", text: "Every university student prefers studying in the library." },
  { id: "cause", text: "Studying in the library causes students to earn higher grades." },
];

export default function DataChartCheckpoint() {
  const [answer, setAnswer] = useState<string | null>(null);
  const maxCount = Math.max(...responses.map((item) => item.count));
  const isCorrect = answer === "library";

  return (
    <section aria-labelledby="data-checkpoint-title" className="my-7 overflow-hidden rounded-lg border border-[#d9e3f1] bg-white shadow-sm">
      <div className="border-b border-[#e4ebf4] bg-[#f4f7fc] px-5 py-4">
        <p className="text-[11px] font-bold uppercase tracking-wide text-[#58759b]">Try it · Sample survey</p>
        <h2 id="data-checkpoint-title" className="mt-1 text-base font-semibold text-[#172033]">What does this chart support?</h2>
        <p className="mt-1 text-sm leading-6 text-[#65748b]">42 students selected the study method they use most often.</p>
      </div>

      <div className="grid gap-6 p-5 md:grid-cols-[minmax(0,1fr)_minmax(240px,0.9fr)]">
        <div aria-label="Bar chart of survey responses">
          <div className="mb-3 flex items-center justify-between text-xs font-semibold text-[#52627a]">
            <span>Study method</span><span>Students</span>
          </div>
          <div className="space-y-4">
            {responses.map((item) => (
              <div key={item.label} className="grid grid-cols-[84px_minmax(0,1fr)_28px] items-center gap-2 text-xs text-[#52627a]">
                <span>{item.label}</span>
                <div className="h-3 overflow-hidden rounded-full bg-[#edf1f7]">
                  <div className="h-full rounded-full bg-[#5368c9]" style={{ width: `${(item.count / maxCount) * 100}%` }} />
                </div>
                <span className="text-right font-semibold text-[#172033]">{item.count}</span>
              </div>
            ))}
          </div>
          <p className="mt-4 text-[11px] text-[#7a879b]">Illustrative sample data · n = 42</p>
        </div>

        <fieldset className="space-y-2">
          <legend className="mb-2 text-sm font-semibold text-[#172033]">Choose the best interpretation</legend>
          {interpretations.map((item) => {
            const selected = answer === item.id;
            const correctChoice = item.id === "library";
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={selected}
                onClick={() => setAnswer(item.id)}
                className={`w-full rounded-md border px-3 py-2.5 text-left text-xs leading-5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5368c9] ${selected ? correctChoice ? "border-[#8fc5b1] bg-[#eff8f4] text-[#245e4c]" : "border-[#edc5be] bg-[#fff5f2] text-[#7d3e34]" : "border-[#e0e6ef] bg-white text-[#52627a] hover:border-[#b6c4df] hover:bg-[#f8faff]"}`}
              >
                {item.text}
              </button>
            );
          })}
          <div aria-live="polite" className="min-h-12 pt-1">
            {answer && (
              <p className={`flex items-start gap-2 text-xs leading-5 ${isCorrect ? "text-[#26735c]" : "text-[#8a5045]"}`}>
                {isCorrect ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : <XCircle className="mt-0.5 h-4 w-4 shrink-0" />}
                <span>{isCorrect ? "Correct. The chart supports a claim about this sample, not every student or the cause of grades." : "Check the bars again. The data shows counts in this sample; it does not prove a universal preference or cause."}</span>
              </p>
            )}
          </div>
          {answer && <button type="button" onClick={() => setAnswer(null)} className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5368c9] hover:underline"><RotateCcw className="h-3.5 w-3.5" />Try again</button>}
        </fieldset>
      </div>
    </section>
  );
}
