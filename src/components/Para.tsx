// src/components/Para.tsx
"use client";
import React from "react";
import { useLanguage } from "@/context/LanguageContext";
import { BookOpen } from "lucide-react";

interface ParaProps {
  children: React.ReactNode;
  className?: string;
  translations?: {
    somali?: string;
    arabic?: string;
    amharic?: string;
  };
}

export default function Para({ children, className, translations }: ParaProps) {
  const { selectedLanguage } = useLanguage();

  const translationText =
    selectedLanguage !== "original" &&
    translations?.[selectedLanguage as keyof typeof translations];

  return (
    <div
      className={`mb-6 text-[16px] leading-8 text-slate-700 dark:text-gray-200 ${className}`}
    >
      {/* Original paragraph */}
      <div className={translationText ? "mb-6" : ""}>{children}</div>

      {/* Translated paragraph (stacked under label) */}
      {translationText && (
        <div className="mt-3 rounded-r-lg border-l-4 border-emerald-400 bg-emerald-50/70 py-3 pl-4 pr-3">
          {/* Icon + T-blog */}
          <div className="mb-1 flex items-center gap-1 text-xs font-semibold text-emerald-700">
            <BookOpen size={14} />
            T-blog (Sarmad)
          </div>

          {/* Translation text (same font as original) */}
          <div className="leading-7 text-slate-700">
            {translationText}
          </div>
        </div>
      )}
    </div>
  );
}
