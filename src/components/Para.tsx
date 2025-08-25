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
      className={`font-roboto text-gray-800 dark:text-gray-200 mb-6 leading-relaxed ${className}`}
    >
      {/* Original paragraph */}
      <div className={translationText ? "mb-6" : ""}>{children}</div>

      {/* Translated paragraph (stacked under label) */}
      {translationText && (
        <div className="mt-1 pl-4 border-l-2 border-blue-400">
          {/* Icon + T-blog */}
          <div className="flex items-center gap-1 text-gold-500 text-xs -mt-1 mb-1">
            <BookOpen size={14} />
            T-blog (Sarmad)
          </div>

          {/* Translation text (same font as original) */}
          <div className="leading-relaxed">
            {translationText}
          </div>
        </div>
      )}
    </div>
  );
}
