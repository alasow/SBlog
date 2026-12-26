import { AlertTriangle, Info, Lightbulb } from "lucide-react";
import type { ReactNode } from "react";

export type CalloutKind = "note" | "warning" | "tip";

export const calloutStyles = {
  note: { label: "Note", icon: Info, border: "border-l-[#2196d2]", header: "bg-[#d7effb] text-[#15577b]" },
  warning: { label: "Warning", icon: AlertTriangle, border: "border-l-[#e69a27]", header: "bg-[#fbe8cc] text-[#85500d]" },
  tip: { label: "Tip", icon: Lightbulb, border: "border-l-[#25a66b]", header: "bg-[#d5f2e3] text-[#176344]" },
};

export function isCalloutKind(value: string): value is CalloutKind {
  return value === "note" || value === "warning" || value === "tip";
}

export default function BlogCallout({ kind, children }: { kind: CalloutKind; children: ReactNode }) {
  const style = calloutStyles[kind];
  const Icon = style.icon;
  return <aside aria-label={style.label} className={`my-4 overflow-hidden rounded-md border border-l-4 border-[#dbe3ef] bg-white shadow-sm ${style.border}`}>
    <div className={`flex items-center gap-2 px-3 py-2 text-sm font-semibold ${style.header}`}><Icon className="h-4 w-4 shrink-0" aria-hidden="true" />{style.label}</div>
    <div className="px-3 py-2.5 text-[15px] leading-7 text-[#33445e]">{children}</div>
  </aside>;
}
