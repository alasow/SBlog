"use client";

import { useState } from "react";
import  Button  from "@/components/ui/button";

interface CodeExplainerProps {
  code: string;
}

export default function CodeExplainer({ code }: CodeExplainerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const generalExplanation = "This code defines a function that calculates the sum of numbers in a list.";
  const lineExplanations = [
    "Line 1: Define a function named 'sumNumbers' that takes 'numbers' as input.",
    "Line 2: Initialize a variable 'total' to 0.",
    "Line 3: Loop through each number in 'numbers'.",
    "Line 4: Add the current number to 'total'.",
    "Line 5: Return the total sum.",
  ];

  const toggleExplanation = () => {
    setIsOpen(!isOpen);
  };

  const speakText = (text: string) => {
    if (!("speechSynthesis" in window)) {
      alert("Sorry, your browser does not support text-to-speech.");
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9; // speed of speech
    utterance.pitch = 1; // pitch

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  const readAll = () => {
    const fullText = `${generalExplanation}\n${lineExplanations.join("\n")}`;
    speakText(fullText);
  };

  return (
    <div className="mt-4 p-4 bg-gray-50 border border-gray-300 rounded-md">
      <div className="flex gap-2">
        <Button onClick={toggleExplanation}>{isOpen ? "Hide Explanation" : "Explain Code"}</Button>
        <Button onClick={readAll} disabled={!isOpen || isSpeaking}>
          {isSpeaking ? "Speaking..." : "Listen"}
        </Button>
      </div>

      {isOpen && (
        <div className="mt-4">
          <h4 className="font-semibold text-gray-700">General Explanation:</h4>
          <p className="text-gray-800 mt-1 whitespace-pre-line">{generalExplanation}</p>

          <h4 className="font-semibold text-gray-700 mt-3">Line by Line Explanation:</h4>
          <ul className="list-disc list-inside mt-1 text-gray-800">
            {lineExplanations.map((line, idx) => (
              <li key={idx}>{line}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
