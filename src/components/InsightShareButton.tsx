"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";

export default function InsightShareButton() {
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: document.title, url });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  return <button type="button" onClick={() => void share()} className="inline-flex min-h-9 items-center gap-2 rounded-md border border-[#d8e0ec] bg-white px-3 text-xs font-semibold text-[#4d607b] transition hover:border-[#bac7e3] hover:text-[#373dbb]" aria-label={copied ? "Article link copied" : "Share article"}>
    {copied ? <Check className="h-4 w-4 text-[#28765d]" aria-hidden="true" /> : <Share2 className="h-4 w-4" aria-hidden="true" />}
    {copied ? "Link copied" : "Share article"}
  </button>;
}
