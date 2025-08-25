"use client";
import React, { useState, useEffect } from "react";

export default function OscillatingLantern() {
  const [isOn, setIsOn] = useState(true);

  // Optional: play a small sound on toggle
  useEffect(() => {
    if (isOn) {
      const audio = new Audio("/sounds/click.mp3"); // place a small mp3 in public/sounds
      audio.volume = 0.2;
      audio.play().catch(() => {}); // ignore if blocked
    }
  }, [isOn]);

  return (
    <div
      className="fixed top-1/2 right-4 z-50 flex flex-col items-center -translate-y-1/2 cursor-pointer"
      onClick={() => setIsOn(!isOn)} // click to toggle
      title="Click to toggle lantern"
    >
      {/* Chain */}
      <div className="w-1 h-8 bg-yellow-700 animate-swing origin-top"></div>

      {/* Lantern */}
      <div className="relative w-12 h-12 bg-transparent border-2 border-yellow-700 rounded-lg transform animate-swing origin-top mt-1">
        {/* Glass panels */}
        <div
          className={`absolute inset-0 rounded ${
            isOn ? "bg-yellow-200 opacity-40" : "bg-gray-800 opacity-10"
          }`}
        ></div>

        {/* Candles/LED lights */}
        <div className="absolute bottom-1 left-1/2 transform -translate-x-1/2 flex space-x-1">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className={`w-1 h-4 rounded ${
                isOn ? "bg-yellow-400 animate-flicker" : "bg-gray-600"
              }`}
              style={{ animationDelay: `${i * 0.15}s` }}
            ></div>
          ))}
        </div>
      </div>

      <style jsx>{`
        @keyframes swing {
          0% { transform: rotate(0deg); }
          25% { transform: rotate(3deg); }
          50% { transform: rotate(0deg); }
          75% { transform: rotate(-3deg); }
          100% { transform: rotate(0deg); }
        }
        .animate-swing {
          animation: swing 2s ease-in-out infinite;
        }

        @keyframes flicker {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
        .animate-flicker {
          animation: flicker 1s infinite;
        }
      `}</style>
    </div>
  );
}
