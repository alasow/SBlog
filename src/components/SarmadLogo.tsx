import Link from "next/link";
import { Sparkles } from "lucide-react";

export default function SarmadLogo({
  compact = false,
  variant = "light",
  small = false,
  href = "/",
}: {
  compact?: boolean;
  variant?: "light" | "dark";
  small?: boolean;
  href?: string;
}) {
  const isDark = variant === "dark";

  return (
    <Link href={href} className="group flex min-w-0 items-center gap-0.5" aria-label="Go to Sarmad home page">
      <span className={`relative flex shrink-0 items-center justify-center ${small ? "h-6 w-6" : "h-10 w-9"}`}>
        <Sparkles className={`${small ? "h-4 w-4" : "h-6 w-6"} ${isDark ? "text-[#ffd84d] drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]" : "text-[#2563eb] drop-shadow-[0_1px_0_rgba(255,255,255,0.75)]"}`} strokeWidth={2.6} />
      </span>
      {!compact && (
        <span className={`-ml-1 truncate font-black tracking-tight ${small ? "translate-y-0 text-base" : "translate-y-1 text-[22px]"} ${isDark ? "text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]" : "text-[#0b1f5d] drop-shadow-[0_1px_0_rgba(255,255,255,0.9)]"}`}>
          Sarmad
        </span>
      )}
    </Link>
  );
}
