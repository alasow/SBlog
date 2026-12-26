"use client";

import { useState, useEffect } from "react";
import Confetti from "react-confetti";
import { motion } from "framer-motion";

export type QuizQuestion = {
  question: string;
  options: string[];
  correct: number[];
};

export default function Quiz1({
  questions,
  onExit,
  passScore = 70,
  mode = "practice",
  onComplete,
}: {
  questions: QuizQuestion[];
  onExit: () => void;
  passScore?: number;
  mode?: "practice" | "assessment";
  onComplete?: (result: { score: number; passed: boolean; correctAnswers: number; questionCount: number; passScore: number }) => void;
}) {
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<number[][]>(
    Array(questions.length).fill([])
  );
  const [selected, setSelected] = useState<number[]>([]);
  const [wrongSelections, setWrongSelections] = useState<number[]>([]);
  const [timeLeft, setTimeLeft] = useState(600);
  const [shakeTrigger, setShakeTrigger] = useState(0);
  const [timeSpent, setTimeSpent] = useState<number[]>(
    Array(questions.length).fill(0)
  );
  const [showSummary, setShowSummary] = useState(false);
  const [finalAnswers, setFinalAnswers] = useState<number[][] | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

  // 🌸 Falling flowers state
  const [showFlowers, setShowFlowers] = useState(false);

  useEffect(() => {
    if (showSummary || submitted || timeLeft === 0) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
      setTimeSpent((prev) => {
        const copy = [...prev];
        copy[current] += 1;
        return copy;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [current, showSummary, submitted, timeLeft]);

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60).toString().padStart(2, "0");
    const s = (sec % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  const isMulti = questions[current].question
    .toLowerCase()
    .startsWith("select all");

  const handleSelect = (idx: number) => {
    if (submitted) return;
    if (isMulti) {
      setSelected((prev) =>
        prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
      );
    } else {
      setSelected([idx]);
    }
  };

  const handleNext = () => {
    if (mode === "assessment" && submitted) {
      if (current === questions.length - 1) {
        setFinalAnswers(answers);
        const correctAnswers = questions.reduce((count, question, index) => {
          const answer = answers[index] ?? [];
          return count + (answer.length === question.correct.length && answer.every((option) => question.correct.includes(option)) ? 1 : 0);
        }, 0);
        const score = Math.round((correctAnswers / questions.length) * 100);
        const minimumScore = Math.min(100, Math.max(0, passScore));
        onComplete?.({ score, passed: score >= minimumScore, correctAnswers, questionCount: questions.length, passScore: minimumScore });
        setShowSummary(true);
        setShowFlowers(true);
        setTimeout(() => setShowFlowers(false), 4000);
      } else {
        setSelected(answers[current + 1] || []);
        setCurrent((prev) => prev + 1);
        setSubmitted(false);
        setIsCorrect(null);
        setWrongSelections([]);
      }
      return;
    }

    const correct = questions[current].correct;
    const chosen = [...selected];
    const isAnswerCorrect =
      chosen.length === correct.length &&
      chosen.every((a) => correct.includes(a));

    setIsCorrect(isAnswerCorrect);

    if (mode === "assessment") {
      const newAnswers = [...answers];
      newAnswers[current] = chosen;
      setAnswers(newAnswers);
      setSubmitted(true);
      setWrongSelections(isAnswerCorrect ? [] : chosen);
      if (!isAnswerCorrect) setShakeTrigger((prev) => prev + 1);
      return;
    }

    if (!isAnswerCorrect) {
      setWrongSelections(chosen);
      setShakeTrigger((prev) => prev + 1);
      setTimeout(() => setIsCorrect(null), 1000);
      return;
    }

    setWrongSelections([]);
    const newAnswers = [...answers];
    newAnswers[current] = selected;
    setAnswers(newAnswers);

    if (current === questions.length - 1) {
      setFinalAnswers(newAnswers);
      const correctAnswers = questions.reduce((count, question, index) => {
        const answer = newAnswers[index] ?? [];
        return count + (answer.length === question.correct.length && answer.every((option) => question.correct.includes(option)) ? 1 : 0);
      }, 0);
      const score = Math.round((correctAnswers / questions.length) * 100);
      const minimumScore = Math.min(100, Math.max(0, passScore));
      onComplete?.({ score, passed: score >= minimumScore, correctAnswers, questionCount: questions.length, passScore: minimumScore });
      setShowSummary(true);
      setShowFlowers(true); // trigger flowers
      setTimeout(() => setShowFlowers(false), 4000); // duration of effect
    } else {
      setSelected(answers[current + 1] || []);
      setCurrent((prev) => prev + 1);
      setIsCorrect(null);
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
    setFinalAnswers(null);
    setSubmitted(false);
    setIsCorrect(null);
  };

  const progressPercent = ((current + 1) / questions.length) * 100;

  if (showSummary) {
    const total = questions.length;
    const completedAnswers = finalAnswers ?? answers;
    const passingScore = Math.min(100, Math.max(0, passScore));
    const completedCorrectCount = questions.reduce((acc, question, index) => {
      const answer = completedAnswers[index] ?? [];
      const correct = answer.length === question.correct.length && answer.every((option) => question.correct.includes(option));
      return acc + (correct ? 1 : 0);
    }, 0);
    const completedPercent = Math.round((completedCorrectCount / total) * 100);
    const passed = completedPercent >= passingScore;
    const totalTimeSpent = timeSpent.reduce((a, b) => a + b, 0);
    const flowerEmojis = ["🌸", "🌼", "🌺", "🌻", "💐"];

    return (
      <div className="max-w-2xl mx-auto relative">
        {/* 🎉 Falling flowers starting above card */}
        {showFlowers && (
          <div className="absolute top-0 left-0 w-full h-full pointer-events-none z-50 overflow-visible">
            {Array.from({ length: 80 }).map((_, i) => (
              <motion.div
                key={i}
                initial={{
                  y: -50 - Math.random() * 200,
                  x: (Math.random() - 0.5) * 100,
                  opacity: 1,
                  scale: 0.5 + Math.random() * 0.5,
                }}
                animate={{
                  y: 300 + Math.random() * 600,
                  x: (Math.random() - 0.5) * 200,
                  rotate: Math.random() * 360,
                  opacity: 0,
                }}
                transition={{
                  duration: 3 + Math.random() * 2,
                  ease: "easeInOut",
                }}
                style={{ left: `${50 + (Math.random() - 0.5) * 50}%` }}
                className="absolute text-3xl"
              >
                {flowerEmojis[Math.floor(Math.random() * flowerEmojis.length)]}
              </motion.div>
            ))}
          </div>
        )}

        {/* Confetti if passed */}
        {passed && (
          <Confetti
            width={500}
            height={400}
            numberOfPieces={120}
            recycle={false}
            gravity={0.3}
            className="absolute top-0 left-0 w-full h-full pointer-events-none"
          />
        )}

        <div className="relative z-10 rounded-lg border border-[#dbe3ef] bg-white p-6 text-center">
          <button
            onClick={onExit}
            className="mb-4 inline-flex text-sm font-medium text-[#53627a] hover:text-[#373dbb]"
          >
            ← Back
          </button>

          <h2 className="mb-3 text-xl font-semibold text-[#172033]">
            {passed
              ? "🎉 Fantastic! You Passed! 🎉"
              : "💪 Keep Going! You Got This!"}
          </h2>
          <p className="text-4xl font-bold mb-2">{completedPercent}%</p>
          <p className="mb-4">You scored {completedCorrectCount} out of {total} questions</p>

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
              Back to lesson
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ---- QUIZ SCREEN ----
  return (
    <div className="relative mx-auto max-w-2xl rounded-lg border border-[#dbe3ef] bg-white p-4 sm:p-5">
      <button
        onClick={onExit}
        className="mb-4 inline-flex text-sm font-medium text-[#53627a] hover:text-[#373dbb]"
      >
        ← Back
      </button>

      {isCorrect && (
        <Confetti
          width={window.innerWidth}
          height={window.innerHeight}
          recycle={false}
          numberOfPieces={150}
        />
      )}

      {/* Progress Bar */}
      <div className="mb-4">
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

      {/* Timer */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">{questions[current].question}</h2>
        <span className="text-sm font-mono text-red-600">
          ⏱ {formatTime(timeLeft)}
        </span>
      </div>

      {/* Options */}
      <div className="space-y-2">
        {questions[current].options.map((opt, idx) => {
          const isWrongSelection = wrongSelections.includes(idx);
          const isSelected = selected.includes(idx);
          const isCorrectAnswer = mode === "assessment" && submitted
            ? questions[current].correct.includes(idx)
            : isCorrect && isSelected && questions[current].correct.includes(idx);

          return (
            <motion.label
              key={`${idx}-${shakeTrigger}`}
              animate={
                isWrongSelection ? { x: [-8, 8, -8, 8, 0] } : {}
              }
              transition={{ duration: 0.4 }}
              className={`flex items-center justify-between p-2 rounded-lg cursor-pointer border transition-colors duration-300
                ${
                  isWrongSelection
                    ? "bg-red-50 border-red-400 text-red-600"
                    : isCorrectAnswer
                    ? "bg-green-50 border-green-500 text-green-700"
                    : isSelected
                    ? "bg-indigo-100 border-indigo-500"
                    : "bg-gray-50 border-gray-300"
                }`}
            >
              <div className="flex items-center">
                <input
                  type={isMulti ? "checkbox" : "radio"}
                  checked={isSelected}
                  onChange={() => {
                    handleSelect(idx);
                    setWrongSelections([]);
                  }}
                  disabled={submitted}
                  className="mr-2"
                  name={`q-${current}`}
                />
                {opt}
              </div>

              {isWrongSelection && (
                <span className="ml-2 text-red-500 font-bold text-lg">✖</span>
              )}

              {isCorrectAnswer && (
                <span className="ml-2 text-green-600 font-bold text-lg">✔</span>
              )}
            </motion.label>
          );
        })}
      </div>

      {mode === "assessment" && submitted && (
        <p role="status" aria-live="polite" className={`mt-4 rounded-md px-3 py-2 text-sm font-medium ${isCorrect ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-800"}`}>
          {isCorrect ? "Correct. You can continue." : "Not quite. The correct answer is highlighted; continue to the next question."}
        </p>
      )}

      {/* Navigation Buttons */}
      <div className="flex justify-between mt-6">
        <button
          className="px-4 py-2 rounded-lg bg-gray-300 text-gray-700 disabled:opacity-50"
          onClick={handlePrev}
          disabled={current === 0 || (mode === "assessment" && submitted)}
        >
          Previous
        </button>
        <button
          className="px-4 py-2 rounded-lg bg-indigo-600 text-white disabled:opacity-50"
          onClick={handleNext}
          disabled={selected.length === 0}
        >
          {mode === "assessment" ? submitted ? current === questions.length - 1 ? "Finish quiz" : "Next question" : "Check answer" : current === questions.length - 1 ? "Finish" : "Next"}
        </button>
      </div>
    </div>
  );
}
