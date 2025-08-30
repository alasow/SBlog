"use client";

import { useState, useEffect } from "react";

export type QuizQuestion = {
  question: string;
  options: string[];
  correct: number[]; // index of correct options
};

export default function Quiz1({
  questions,
  onExit,
}: {
  questions: QuizQuestion[];
  onExit: () => void;   // 👈 new prop
}) {
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<number[][]>(
    Array(questions.length).fill([])
  );
  const [selected, setSelected] = useState<number[]>([]);
  const [timeLeft, setTimeLeft] = useState(600); // 10 min
  const [timeSpent, setTimeSpent] = useState<number[]>(
    Array(questions.length).fill(0)
  );
  const [showSummary, setShowSummary] = useState(false);

  // timer countdown + track per-question time
  useEffect(() => {
    if (showSummary || timeLeft === 0) return; // stop timer when quiz finished

    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
      setTimeSpent((prev) => {
        const copy = [...prev];
        copy[current] += 1;
        return copy;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [current, showSummary, timeLeft]);

  // format mm:ss
  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60).toString().padStart(2, "0");
    const s = (sec % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  const isMulti = questions[current].question
    .toLowerCase()
    .startsWith("select all");

  const handleSelect = (idx: number) => {
    if (isMulti) {
      setSelected((prev) =>
        prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
      );
    } else {
      setSelected([idx]);
    }
  };

  const handleNext = () => {
    const newAnswers = [...answers];
    newAnswers[current] = selected;
    setAnswers(newAnswers);

    if (current === questions.length - 1) {
      setShowSummary(true);
    } else {
      setSelected(answers[current + 1] || []);
      setCurrent((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    setCurrent((prev) => prev - 1);
    setSelected(answers[current - 1] || []);
  };

  const handleRetake = () => {
    setCurrent(0);
    setAnswers(Array(questions.length).fill([]));
    setSelected([]);
    setTimeLeft(600);
    setTimeSpent(Array(questions.length).fill(0));
    setShowSummary(false);
  };

  const progressPercent = ((current + 1) / questions.length) * 100;

  // ---- RESULTS SCREEN ----
  if (showSummary) {
    const total = questions.length;
    const correctCount = questions.reduce((acc, q, idx) => {
      const ans = answers[idx];
      const isCorrect =
        ans.length === q.correct.length &&
        ans.every((a) => q.correct.includes(a));
      return acc + (isCorrect ? 1 : 0);
    }, 0);

    const percent = Math.round((correctCount / total) * 100);
    const passingScore = 70; // %
    const passed = percent >= passingScore;

    const totalTimeSpent = timeSpent.reduce((a, b) => a + b, 0);

    return (
      <div className="max-w-2xl mx-auto p-6 rounded-2xl shadow-lg bg-white text-center">
        {/* 🔙 Return Arrow */}
        <button
          onClick={onExit}
          className="absolute top-4 left-4 text-gray-600 hover:text-gray-900"
        >
          ← Back
        </button>

        <h2 className="text-2xl font-bold mb-4">Quiz Results</h2>

        <p className="text-4xl font-extrabold mb-2">{percent}%</p>
        <p className="mb-4">
          You scored {correctCount} out of {total} questions
        </p>

        <div className="flex justify-center gap-6 mb-6">
          <div className="p-4 bg-gray-100 rounded-xl">
            <p className="text-sm text-gray-500">Time Taken</p>
            <p className="font-semibold">{formatTime(totalTimeSpent)}</p>
          </div>
          <div className="p-4 bg-gray-100 rounded-xl">
            <p className="text-sm text-gray-500">Passing Score</p>
            <p
              className={`font-semibold ${
                passed ? "text-green-600" : "text-red-600"
              }`}
            >
              {passingScore}%
            </p>
          </div>
        </div>

        {passed ? (
          <p className="text-green-600 font-medium mb-6">
            🎉 Congratulations! You passed.
          </p>
        ) : (
          <p className="text-red-600 font-medium mb-6">
            Not quite there yet! Keep practicing.
          </p>
        )}

        <div className="flex justify-center gap-3">
          <button
            onClick={handleRetake}
            className="px-4 py-2 rounded-lg bg-indigo-600 text-white"
          >
            Retake Quiz
          </button>
          <button
            onClick={onExit}
            className="px-4 py-2 rounded-lg bg-gray-200 text-gray-700"
          >
            Back to Card
          </button>
        </div>
      </div>
    );
  }

  // ---- QUIZ SCREEN ----
  return (
    <div className="relative max-w-2xl mx-auto p-6 rounded-2xl shadow-lg bg-white">
      {/* 🔙 Return Arrow */}
      <button
        onClick={onExit}
        className="absolute top-4 left-4 text-gray-600 hover:text-gray-900"
      >
        ← Back
      </button>

      {/* Progress Bar */}
      <div className="mb-4">
        <br />
        <div className="flex justify-between text-sm mb-1">
          <span>
            Question {current + 1} of {questions.length}
          </span>
          <span>{progressPercent.toFixed(0)}% Complete</span>
        </div>
        <div className="w-full h-2 bg-gray-200 rounded-full">
          <div
            className="h-2 bg-indigo-500 rounded-full"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Timer aligned to right */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">{questions[current].question}</h2>
        <span className="text-sm font-mono text-red-600">
          ⏱ {formatTime(timeLeft)}
        </span>
      </div>

      {/* Options */}
      <div className="space-y-2">
        {questions[current].options.map((opt, idx) => (
          <label
            key={idx}
            className={`block p-2 rounded-lg cursor-pointer border ${
              selected.includes(idx)
                ? "bg-indigo-100 border-indigo-500"
                : "bg-gray-50 border-gray-300"
            }`}
          >
            <input
              type={isMulti ? "checkbox" : "radio"}
              checked={selected.includes(idx)}
              onChange={() => handleSelect(idx)}
              className="mr-2"
              name={`q-${current}`}
            />
            {opt}
          </label>
        ))}
      </div>

      {/* Navigation Buttons */}
      <div className="flex justify-between mt-6">
        <button
          className="px-4 py-2 rounded-lg bg-gray-300 text-gray-700 disabled:opacity-50"
          onClick={handlePrev}
          disabled={current === 0}
        >
          Previous
        </button>
        <button
          className="px-4 py-2 rounded-lg bg-indigo-600 text-white disabled:opacity-50"
          onClick={handleNext}
          disabled={selected.length === 0}
        >
          {current === questions.length - 1 ? "Finish" : "Next"}
        </button>
      </div>
    </div>
  );
}
