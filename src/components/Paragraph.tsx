// src/components/Paragraph.tsx
"use client";

type ParagraphProps = {
  children: React.ReactNode;
  className?: string;
};

export function Paragraph({ children, className = "" }: ParagraphProps) {
  return (
    <p
      className={`text-gray-800 text-base leading-relaxed indent-8 text-justify mb-4 ${className}`}
    >
      {children}
    </p>
  );
}
