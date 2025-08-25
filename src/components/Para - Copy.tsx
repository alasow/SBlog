// src/components/Para.tsx
"use client";
import React, { useState, useEffect } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { BookOpen } from "lucide-react";

interface ParaProps {
  children: string; // plain text paragraph
  className?: string;
  // optional pre-defined translations, in case you want static ones
  translations?: {
    somali?: string;
    arabic?: string;
    amharic?: string;
  };
}

export default function Para({ children, className, translations }: ParaProps) {
  const { selectedLanguage } = useLanguage();
  const [dynamicTranslation, setDynamicTranslation] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Decide which translation to show: static or dynamic
  const translationText =
    selectedLanguage !== "original"
      ? translations?.[selectedLanguage as keyof typeof translations] || dynamicTranslation
      : null;

  // Fetch dynamic translation if no static translation exists
  useEffect(() => {
    const fetchTranslation = async () => {
      if (selectedLanguage === "original" || translations?.[selectedLanguage as keyof typeof translations]) {
        setDynamicTranslation(null);
        return;
      }
      setLoading(true);
      try {
        const res = await fetch("/api/translate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text: children,
            targetLang: selectedLanguage,
          }),
        });
        const data = await res.json();
        setDynamicTranslation(data.translated);
      } catch (err) {
        console.error("Translation error:", err);
        setDynamicTranslation("Translation failed");
      } finally {
        setLoading(false);
      }
    };

    fetchTranslation();
  }, [children, selectedLanguage, translations]);

  return (
    <div className={`font-roboto text-gray-800 dark:text-gray-200 mb-6 leading-relaxed ${className}`}>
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
            {loading ? "Translating..." : translationText}
          </div>
        </div>
      )}
    </div>
  );
}
