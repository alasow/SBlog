"use client";

import { useState, type ReactNode } from "react";

type BoxProps = {
  children: ReactNode;
  title?: string;
};

export function ConceptBox({ children, title = "Concept" }: BoxProps) {
  return (
    <section className="my-6 overflow-hidden rounded-lg border border-sky-200 bg-sky-50 shadow-sm">
      <div className="bg-sky-100 px-4 py-2 text-sm font-black uppercase tracking-wide text-sky-800">
        {title}
      </div>
      <div className="px-5 py-4 text-[17px] leading-8 text-slate-700">
        {children}
      </div>
    </section>
  );
}

export function ExampleBox({ children, title = "Example" }: BoxProps) {
  return (
    <section className="my-6 overflow-hidden rounded-lg border border-cyan-200 bg-cyan-50 shadow-sm">
      <div className="bg-yellow-50 px-4 py-2 text-lg font-bold text-blue-700">
        {title}
      </div>
      <div className="px-5 py-6 text-center text-3xl font-black tracking-wide text-blue-600">
        {children}
      </div>
    </section>
  );
}

export function TryIt({
  children,
  question,
  answer,
}: {
  children: ReactNode;
  question: string;
  answer?: string;
}) {
  const [value, setValue] = useState("");
  const [checked, setChecked] = useState(false);
  const normalizedValue = value.trim().toLowerCase();
  const normalizedAnswer = answer?.trim().toLowerCase();
  const isCorrect = Boolean(
    normalizedAnswer && normalizedValue === normalizedAnswer
  );

  return (
    <section className="my-8 rounded-lg border border-rose-100 bg-white p-5 shadow-sm">
      <h3 className="mb-3 text-2xl font-bold text-rose-500">Try It</h3>
      <p className="mb-5 text-lg leading-8 text-slate-700">
        Write the answer using numerals:
      </p>
      <div className="mb-5 rounded-lg bg-slate-50 px-5 py-4 text-center text-4xl font-black text-slate-800">
        {question}
      </div>
      {answer && (
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-center">
          <input
            value={value}
            onChange={(event) => {
              setValue(event.target.value);
              setChecked(false);
            }}
            inputMode="numeric"
            className="h-12 w-full rounded-lg border border-slate-300 bg-white px-4 text-center text-2xl font-black text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:w-40"
            aria-label={`Answer for ${question}`}
            placeholder="?"
          />
          <button
            type="button"
            onClick={() => setChecked(true)}
            className="h-12 rounded-lg bg-blue-600 px-5 text-sm font-black text-white transition hover:bg-blue-700"
          >
            Check
          </button>
        </div>
      )}
      {checked && (
        <p
          className={`mb-5 rounded-lg px-4 py-3 text-center text-lg font-black ${
            isCorrect
              ? "bg-emerald-50 text-emerald-700"
              : "bg-amber-50 text-amber-800"
          }`}
        >
          {isCorrect ? "Correct!" : "Try again, then open the answer if you need help."}
        </p>
      )}
      <details className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3">
        <summary className="cursor-pointer font-bold text-emerald-800">
          Show answer
        </summary>
        <div className="mt-3 text-xl font-black text-emerald-700">
          {children}
        </div>
      </details>
    </section>
  );
}
