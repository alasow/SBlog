// src/components/Heading.tsx
import * as React from "react";
import type { ElementType } from "react";

type Level = 1 | 2 | 3 | 4 | 5 | 6;
type HeadingTag = "h1" | "h2" | "h3" | "h4" | "h5" | "h6";

interface HeadingProps extends React.HTMLAttributes<HTMLHeadingElement> {
  level?: Level;
  align?: "left" | "center" | "right";
}

const sizes: Record<Level, string> = {
  1: "text-xl md:text-2xl mb-5 mt-2 tracking-normal",
  2: "text-lg md:text-xl mb-4 mt-7 tracking-normal",
  3: "text-base md:text-lg mb-3 mt-5 tracking-normal",
  4: "text-lg mb-3 mt-5 tracking-normal",
  5: "text-base mb-2 mt-4 tracking-normal",
  6: "text-sm mb-2 mt-4 uppercase tracking-wide",
};

export default function Heading({
  level = 1,
  align = "left",
  className = "",
  children,
  ...rest
}: HeadingProps) {
  const Tag: ElementType = `h${level}` as HeadingTag;
  const alignClass = align === "center" ? "text-center" : align === "right" ? "text-right" : "text-left";
  const cls = `font-bold leading-tight text-slate-950 dark:text-white ${alignClass} ${sizes[level]} ${className}`;
  return React.createElement(Tag, { className: cls, ...rest }, children);
}
