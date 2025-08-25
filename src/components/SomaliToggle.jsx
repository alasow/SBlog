"use client";

import { useSomali } from "@/components/SomaliProvider";

export default function SomaliToggle() {
  const { showSomali, toggleSomali } = useSomali();

  return (
    <button
      onClick={toggleSomali}
      className="px-3 py-1 rounded-md bg-blue-600 text-white text-sm hover:bg-blue-700"
    >
      {showSomali ? "Hide Somali" : "Show Somali"}
    </button>
  );
}
