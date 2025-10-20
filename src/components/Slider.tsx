"use client";

import { useState,useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

type Slide = {
  title: string;
  description?: string;
  icon?: React.ReactNode;
};

export default function Slider({ slides }: { slides: Slide[] }) {
  const [current, setCurrent] = useState(0);

  const nextSlide = () =>
    setCurrent((prev) => (prev === slides.length - 1 ? 0 : prev + 1));

  const prevSlide = () =>
    setCurrent((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
useEffect(() => {
  const timer = setInterval(nextSlide, 5000);
  return () => clearInterval(timer);
}, [current]);

  return (
    <div className="relative w-full h-full flex flex-col justify-center items-center bg-white shadow-sm rounded-md overflow-hidden">
      {/* Slide content */}
      <div className="flex flex-col items-center justify-center px-4 text-center w-full h-full transition-all duration-300 ease-in-out">
        <div className="flex justify-center mb-3">{slides[current].icon}</div>
        <h2 className="text-lg font-semibold text-gray-800">{slides[current].title}</h2>
        {slides[current].description && (
          <p className="text-gray-600 mt-2 text-sm">{slides[current].description}</p>
        )}
      </div>

      {/* Controls */}
      <button
        onClick={prevSlide}
        className="absolute left-3 top-1/2 -translate-y-1/2 bg-gray-100 p-2 rounded-full shadow hover:bg-gray-200"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <button
        onClick={nextSlide}
        className="absolute right-3 top-1/2 -translate-y-1/2 bg-gray-100 p-2 rounded-full shadow hover:bg-gray-200"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Dots */}
      <div className="absolute bottom-4 flex justify-center space-x-2">
        {slides.map((_, idx) => (
          <div
            key={idx}
            onClick={() => setCurrent(idx)}
            className={`w-2.5 h-2.5 rounded-full cursor-pointer ${
              idx === current ? "bg-blue-500" : "bg-gray-300"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
