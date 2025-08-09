"use client";

import { useState, useEffect } from "react";

export default function MyButton({ children }: { children: React.ReactNode }) {
  const [showTip, setShowTip] = useState(false);

  const handleClick = () => {
    setShowTip(true);
  };

  useEffect(() => {
    if (showTip) {
      const timer = setTimeout(() => setShowTip(false), 2500);
      return () => clearTimeout(timer);
    }
  }, [showTip]);

  return (
    <>
      <button
        style={{
          padding: "8px 16px",
          background: "skyblue",
          border: "none",
          borderRadius: "6px",
          cursor: "pointer",
          fontSize: "1rem",
        }}
        onClick={handleClick}
      >
        {children}
      </button>

      {showTip && (
        <div
          style={{
            position: "fixed",
            top: "20px",
            left: "50%",
            transform: "translateX(-50%)",
            background: "#fef9c3",
            color: "#78350f",
            padding: "10px 16px",
            borderRadius: "8px",
            boxShadow: "0 4px 10px rgba(0,0,0,0.15)",
            fontSize: "1rem",
            fontWeight: "500",
            animation: "fadeInOut 2.5s ease forwards",
            zIndex: 9999,
          }}
        >
          🎉 Congratulations!
        </div>
      )}

      <style jsx>{`
        @keyframes fadeInOut {
          0% {
            opacity: 0;
            transform: translate(-50%, -20px);
          }
          10% {
            opacity: 1;
            transform: translate(-50%, 0);
          }
          90% {
            opacity: 1;
            transform: translate(-50%, 0);
          }
          100% {
            opacity: 0;
            transform: translate(-50%, -20px);
          }
        }
      `}</style>
    </>
  );
}
