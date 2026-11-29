"use client";

import { useState, useEffect } from "react";

export function Quote({
  children,
  translation,
}: {
  children: React.ReactNode;
  translation?: string;
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  return (
    <blockquote
      className={`my-6 rounded-r-xl border-l-4 bg-slate-50 px-5 py-4 text-[16px] italic leading-8 text-slate-700 transition-colors duration-700 ${
        visible ? "border-emerald-500" : "border-transparent"
      }`}
    >
      {children}
      {translation && (
        <div className="mt-3 border-l border-slate-300 pl-3 text-sm not-italic leading-6 text-slate-500">
          &quot;{translation}&quot;
        </div>
      )}
    </blockquote>
  );
}
