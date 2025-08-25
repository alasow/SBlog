// src/components/LessonLanguageSwitcher.tsx
"use client";
import { Listbox } from "@headlessui/react";
import { useLanguage } from "@/context/LanguageContext";
import { CheckIcon, ChevronDownIcon } from "@heroicons/react/24/solid";

const LANGUAGES = [
  { code: "", label: "Original" },
  { code: "somali", label: "Somali" },
  { code: "arabic", label: "Arabic" },
  { code: "amharic", label: "Amharic" },
];

export function LessonLanguageSwitcher() {
  const { selectedLanguage, setSelectedLanguage } = useLanguage();
  const current = LANGUAGES.find(l => l.code === selectedLanguage) || LANGUAGES[0];

  return (
    <Listbox value={selectedLanguage} onChange={(val) => setSelectedLanguage(val)}>
      <div className="relative w-40">
        <Listbox.Button className="relative w-full cursor-pointer bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md pl-3 pr-10 py-2 text-left shadow-sm focus:outline-none focus:ring-1 focus:ring-blue-500">
          <span className="block">{current.label}</span>
          <span className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
            <ChevronDownIcon className="h-5 w-5 text-gray-400" />
          </span>
        </Listbox.Button>

        <Listbox.Options className="absolute mt-1 w-full bg-white dark:bg-gray-800 shadow-lg max-h-60 rounded-md py-1 text-base ring-1 ring-black ring-opacity-5 overflow-auto focus:outline-none z-50">
          {LANGUAGES.map((lang) => (
            <Listbox.Option
              key={lang.code}
              value={lang.code}
              className={({ active }) =>
                `cursor-pointer select-none relative py-2 pl-3 pr-9 ${
                  active ? "bg-blue-100 dark:bg-blue-600" : ""
                }`
              }
            >
              {({ selected }) => (
                <>
                  <span
                    className={`block truncate ${
                      selected ? "font-semibold" : "font-normal"
                    }`}
                  >
                    {lang.label}
                  </span>
                  {selected ? (
                    <span className="absolute inset-y-0 right-0 flex items-center pr-4 text-blue-600">
                      <CheckIcon className="h-5 w-5" />
                    </span>
                  ) : null}
                </>
              )}
            </Listbox.Option>
          ))}
        </Listbox.Options>
      </div>
    </Listbox>
  );
}
