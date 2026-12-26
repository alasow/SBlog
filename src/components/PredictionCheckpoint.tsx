"use client";

import { useState } from "react";
import { CheckCircle2, CircleHelp, RotateCcw } from "lucide-react";

export default function PredictionCheckpoint({ code, question, options, correctIndex, explanation }: {
  code: string; question: string; options: string[]; correctIndex: number; explanation: string;
}) {
  const [selected, setSelected] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  return <section className="my-7 rounded-lg border border-[#d9e3f1] bg-white p-4 shadow-sm sm:p-5" aria-label="Prediction checkpoint">
    <div className="flex items-center gap-2 text-[#373dbb]"><CircleHelp className="h-5 w-5" aria-hidden="true" /><span className="text-xs font-semibold uppercase tracking-wide">Prediction checkpoint</span></div>
    <h3 className="mt-2 text-base font-semibold text-[#172033]">{question}</h3>
    <pre className="my-3 overflow-x-auto rounded-md bg-[#101a2e] p-3 text-sm leading-6 text-[#e7efff]"><code>{code}</code></pre>
    <fieldset className="space-y-2"><legend className="sr-only">Choose the predicted output</legend>
      {options.map((option, index) => <label key={option} className={`flex cursor-pointer items-center gap-3 rounded-md border px-3 py-2 text-sm ${selected === index ? "border-[#aeb5ef] bg-[#eef0ff]" : "border-[#dbe3ef] text-[#53627a]"}`}>
        <input type="radio" name="prediction-output" checked={selected === index} onChange={() => { setSelected(index); setChecked(false); }} className="accent-[#373dbb]" /><code>{option}</code>
      </label>)}
    </fieldset>
    <div className="mt-3 flex gap-2"><button type="button" disabled={selected === null} onClick={() => setChecked(true)} className="rounded-md bg-[#373dbb] px-3 py-2 text-sm font-semibold text-white disabled:opacity-50">Check prediction</button>
      {checked && <button type="button" onClick={() => { setSelected(null); setChecked(false); }} className="inline-flex items-center gap-1 rounded-md px-2 text-sm text-[#53627a]"><RotateCcw className="h-4 w-4" />Retry</button>}
    </div>
    <div aria-live="polite">{checked && <p className={`mt-3 flex items-start gap-2 rounded-md px-3 py-2 text-sm ${selected === correctIndex ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-900"}`}><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />{selected === correctIndex ? `Correct. ${explanation}` : "Not quite. Trace the assignments from top to bottom and try again."}</p>}</div>
  </section>;
}
