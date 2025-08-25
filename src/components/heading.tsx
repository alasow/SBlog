// src/components/Heading.tsx
import * as React from "react";
import type { ElementType } from "react";

type Level = 1 | 2 | 3 | 4 | 5 | 6;
type HeadingTag = "h1" | "h2" | "h3" | "h4" | "h5" | "h6";

interface HeadingProps extends React.HTMLAttributes<HTMLHeadingElement> {
  level?: Level;
}

const sizes: Record<Level, string> = {
  1: "text-4xl mb-6",
  2: "text-3xl mb-5",
  3: "text-2xl mb-4",
  4: "text-xl mb-3",
  5: "text-lg mb-2",
  6: "text-base mb-1",
};

export default function Heading({
  level = 1,
  className = "",
  children,
  ...rest
}: HeadingProps) {
  const Tag: ElementType = `h${level}` as HeadingTag;
  const cls = `font-bold text-gray-900 dark:text-white ${sizes[level]} ${className}`;
  return React.createElement(Tag, { className: cls, ...rest }, children);
}
