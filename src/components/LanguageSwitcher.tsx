// src/components/LanguageSwitcher.tsx
"use client";
import React from "react";
import { useLanguage } from "@/context/LanguageContext";

const LANGUAGES = [
  { code: "somali", label: "Somali" },
  { code: "arabic", label: "Arabic" },
  { code: "amharic", label: "Amharic" },
];

export function LanguageSwitcher() {
  const { selectedLanguage, setSelectedLanguage } = useLanguage();

  return (
    <div className="flex flex-col gap-2 p-4 border-r border-gray-300 dark:border-gray-700">
      <h3 className="font-bold mb-2">Languages</h3>
      {LANGUAGES.map((lang) => (
        <label key={lang.code} className="flex items-center gap-2 cursor-pointer">
          <input
            type="radio"
            name="language"
            checked={selectedLanguage === lang.code}
            onChange={() => setSelectedLanguage(lang.code)}
          />
          <span>{lang.label}</span>
        </label>
      ))}
      <label className="flex items-center gap-2 cursor-pointer mt-2">
        <input
          type="radio"
          name="language"
          checked={selectedLanguage === ""}
          onChange={() => setSelectedLanguage("")}
        />
        <span>Original Only</span>
      </label>
    </div>
  );
}
