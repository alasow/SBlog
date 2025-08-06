"use client";

import React from "react";

export const CodeBlock = ({ children }: { children: string }) => {
  return (
    <div
      style={{
        backgroundColor: "#000",
        color: "#fff",
        padding: "1rem",
        borderRadius: "8px",
        fontFamily: "monospace",
        whiteSpace: "pre-wrap",
      }}
    >
      <pre>
        <code>{children}</code>
      </pre>
    </div>
  );
};
