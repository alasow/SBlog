// src/components/HeadingBlock.tsx
"use client";

import  Heading  from "./heading";
import { Paragraph } from "./Paragraph";

type HeadingBlockProps = {
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  title: string;
  children?: React.ReactNode;
};

export function HeadingBlock({ level = 1, title, children }: HeadingBlockProps) {
  return (
    <div className="mb-4">
      <Heading level={level}>{title}</Heading>
      {children && <Paragraph>{children}</Paragraph>}
    </div>
  );
}
