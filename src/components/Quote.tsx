"use client";

import { useState, useEffect } from "react";

export function Quote({
  children,
  translation,
}: {
  children: React.ReactNode;
  translation?: string;
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  return (
    <blockquote
      style={{
        fontStyle: "italic",
        borderLeft: `4px solid ${visible ? "#0a7a0a" : "transparent"}`, // green fade
        margin: "16px 0",
        paddingLeft: "10px",
        color: "#555",
        position: "relative",
        transition: "border-color 1s ease-in",
        borderRadius: 4,
      }}
    >
      {children}
      {translation && (
        <div
          style={{
            marginTop: "0",
            fontSize: "0.85rem",
            color: "#888",
            fontStyle: "normal",
            paddingLeft: "12px",
            transform: "translateX(-2px)",
            lineHeight: 1,
          }}
        >
          &quot;{translation}&quot;
        </div>
      )}
    </blockquote>
  );
}
