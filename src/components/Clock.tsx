"use client";

import { useEffect, useState } from "react";

export default function Clock() {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const hours = time.getHours();
  const minutes = time.getMinutes();
  const seconds = time.getSeconds();
  const ampm = hours >= 12 ? "PM" : "AM";
  const hour12 = hours % 12 || 12;

  // Angles
  const secondDeg = seconds * 6;
  const minuteDeg = minutes * 6 + seconds * 0.1;
  const hourDeg = hour12 * 30 + minutes * 0.5;

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Digital Clock */}
      <div className="bg-gradient-to-r from-black via-gray-900 to-black text-green-400 font-mono text-4xl px-6 py-2 rounded-xl shadow-2xl">
        {hour12.toString().padStart(2, "0")}:
        {minutes.toString().padStart(2, "0")}:
        {seconds.toString().padStart(2, "0")} {ampm}
      </div>

      {/* Date */}
      <div className="text-center">
        <p className="text-lg font-semibold text-gray-700">
          {time.toLocaleDateString("en-US", { weekday: "long" })}
        </p>
        <p className="text-xl text-gray-900 font-medium">
          {time.getDate()}{" "}
          {time.toLocaleDateString("en-US", { month: "long" })}{" "}
          {time.getFullYear()}
        </p>
      </div>

      {/* Analog Clock */}
      <div className="relative w-80 h-80 rounded-full border-8 border-gray-800 flex items-center justify-center shadow-[0_0_20px_rgba(0,0,0,0.5)] bg-gradient-to-b from-gray-100 to-gray-300">
        {/* Numbers */}
        {Array.from({ length: 12 }).map((_, i) => {
          const angle = ((i + 1) / 12) * 2 * Math.PI;
          const radius = 140 / 2 - 10;
          const x = 50 + radius * Math.sin(angle) / (140 / 100);
          const y = 50 - radius * Math.cos(angle) / (140 / 100);
          const num = i + 1;
          const isQuarter = num % 3 === 0;
          return (
            <div
              key={i}
              className={`absolute ${
                isQuarter ? "text-2xl font-extrabold text-gray-900" : "text-lg font-semibold text-gray-700"
              }`}
              style={{
                left: `${x}%`,
                top: `${y}%`,
                transform: "translate(-50%, -50%)",
              }}
            >
              {num}
            </div>
          );
        })}

        {/* Hour hand */}
        <div
          className="absolute bg-gray-900 rounded-lg"
          style={{
            width: "6px",
            height: "70px",
            bottom: "50%",
            transformOrigin: "center bottom",
            transform: `rotate(${hourDeg}deg)`,
          }}
        />
        {/* Minute hand */}
        <div
          className="absolute bg-blue-600 rounded-lg"
          style={{
            width: "4px",
            height: "100px",
            bottom: "50%",
            transformOrigin: "center bottom",
            transform: `rotate(${minuteDeg}deg)`,
          }}
        />
        {/* Second hand */}
        <div
          className="absolute bg-red-500 rounded-lg"
          style={{
            width: "2px",
            height: "110px",
            bottom: "50%",
            transformOrigin: "center bottom",
            transform: `rotate(${secondDeg}deg)`,
          }}
        />
        {/* Second hand tail */}
        <div
          className="absolute bg-red-500 rounded-lg"
          style={{
            width: "2px",
            height: "30px",
            top: "50%",
            transformOrigin: "center top",
            transform: `rotate(${secondDeg}deg)`,
          }}
        />
        {/* Center circle */}
        <div className="absolute w-6 h-6 bg-black rounded-full z-10 border-2 border-red-500" />

        {/* Tick marks */}
        {Array.from({ length: 60 }).map((_, i) => {
          const angle = (i / 60) * 360;
          const isHour = i % 5 === 0;
          return (
            <div
              key={i}
              className="absolute bg-gray-800"
              style={{
                width: isHour ? "3px" : "1px",
                height: isHour ? "16px" : "8px",
                top: "50%",
                left: "50%",
                transform: `rotate(${angle}deg) translateY(-152px)`,
                transformOrigin: "center",
              }}
            />
          );
        })}
      </div>
    </div>
  );
}
