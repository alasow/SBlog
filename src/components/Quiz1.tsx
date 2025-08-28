"use client";

import { useState } from "react";

export type QuizQuestion = {
  question: string;
  options: string[];
  correct: number[]; // index of correct options
};

export default function Quiz1({ questions }: { questions: QuizQuestion[] }) {
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<number[][]>([]);
  const [selected, setSelected] = useState<number[]>([]);

  const [showSummary, setShowSummary] = useState(false);

  const handleOptionToggle = (index: number) => {
    setSelected((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };

  const handleNext = () => {
    setAnswers([...answers, selected]);
    setSelected([]);
    if (current + 1 < questions.length) {
      setCurrent(current + 1);
    } else {
      setShowSummary(true);
    }
  };

  const handlePrev = () => {
    if (current > 0) {
      setCurrent(current - 1);
      setSelected(answers[current - 1] || []);
      setAnswers(answers.slice(0, current));
    }
  };

  const handleRetake = () => {
    setCurrent(0);
    setAnswers([]);
    setSelected([]);
    setShowSummary(false);
  };

  if (showSummary) {
    return (
      <div className="p-4 border rounded shadow-md bg-white">
        <h2 className="text-xl font-bold mb-2">Quiz Summary</h2>
        {questions.map((q, idx) => {
          const userAnswer = answers[idx] || [];
          const correctAnswer = q.correct;
          const isCorrect =
            userAnswer.sort().toString() === correctAnswer.sort().toString();
          return (
            <div
              key={idx}
              className={`p-2 my-2 border rounded ${
                isCorrect ? "bg-green-100" : "bg-red-100"
              }`}
            >
              <p className="font-semibold">{q.question}</p>
              <p>
                Your answer:{" "}
                {userAnswer.map((i) => q.options[i]).join(", ") || "None"}
              </p>
              {!isCorrect && (
                <p>Correct answer: {correctAnswer.map((i) => q.options[i]).join(", ")}</p>
              )}
            </div>
          );
        })}
        <button
          onClick={handleRetake}
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Retake Quiz
        </button>
      </div>
    );
  }

  const question = questions[current];

  return (
    <div className="p-4 border rounded shadow-md bg-white">
      <div className="mb-2 text-gray-500">
        Question {current + 1} of {questions.length}
      </div>
      <h3 className="text-lg font-bold mb-2">{question.question}</h3>
      <div className="flex flex-col gap-2 mb-4">
        {question.options.map((option, idx) => (
          <label
            key={idx}
            className="border p-2 rounded cursor-pointer hover:bg-gray-100 flex items-center"
          >
            <input
              type="checkbox"
              className="mr-2"
              checked={selected.includes(idx)}
              onChange={() => handleOptionToggle(idx)}
            />
            {option}
          </label>
        ))}
      </div>
      <div className="flex justify-between">
        <button
          onClick={handlePrev}
          disabled={current === 0}
          className={`px-4 py-2 rounded ${
            current === 0
              ? "bg-gray-300 cursor-not-allowed"
              : "bg-gray-600 text-white hover:bg-gray-700"
          }`}
        >
          Previous
        </button>
        <button
          onClick={handleNext}
          className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700"
        >
          {current + 1 === questions.length ? "Finish" : "Next"}
        </button>
      </div>
    </div>
  );
}
