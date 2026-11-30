"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Quiz1, { QuizQuestion } from "./Quiz1";

type QuizInfo = {
  title: string;
  difficulty: "Easy" | "Medium" | "Hard";
  duration: string;
  passScore: number;
  questions: number;
  description: string;
  topics: string[];
  learning: string[];
  audience: string;
};

export default function QuizCard({ quiz }: { quiz: QuizInfo }) {
  const [showModal, setShowModal] = useState(false);
  const [startQuiz, setStartQuiz] = useState(false);

  if (startQuiz) {
    return (
      <Quiz1
        questions={[
          {
            question: "Which methods can be used to modify a list?",
            options: ["len()", "append()", "insert()", "remove()"],
            correct: [1],
          },
          {
            question: "Which keyword is used to define a function?",
            options: ["def", "func", "function", "lambda"],
            correct: [0],
          },
          {
            question: "Which of these are Python data types?",
            options: ["int", "float", "string", "list", "integer"],
            correct: [0],
          },
        ]}
        onExit={() => setStartQuiz(false)}
      />
    );
  }

  return (
    <>
      {/* Only the card interface rotates */}
      <motion.div
        className="max-w-sm mx-auto rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-300 border border-gray-100 bg-white"
        animate={{ rotate: [-3, 3, -3] }} // gentle back-and-forth
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        style={{ transformOrigin: "center" }}
      >
        {/* Gradient top border */}
        <div className="h-1.5 bg-gradient-to-r from-green-500 to-green-500"></div>

        {/* Content */}
        <div className="p-5">
          <h3 className="text-lg font-bold text-gray-900">{quiz.title}</h3>

          <div className="flex flex-wrap gap-2 mt-2">
            <span className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded-full">
              beginner
            </span>
            <span className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded-full">
              introduction
            </span>
            <span className="px-2 py-1 text-xs bg-indigo-100 text-indigo-600 rounded-full font-medium">
              {quiz.difficulty}
            </span>
          </div>

          <p className="mt-3 text-gray-600 text-sm line-clamp-3">
            {quiz.description}
          </p>
        </div>

        {/* Footer */}
        <div className="flex justify-between items-center px-5 py-3 border-t bg-gray-50 text-sm">
          <button
            onClick={() => setShowModal(true)}
            className="text-indigo-600 font-medium hover:underline"
          >
            Preview details
          </button>
          <button
            onClick={() => setStartQuiz(true)}
            className="flex items-center gap-1 text-indigo-600 font-medium hover:text-indigo-800"
          >
            Start Quiz →
          </button>
        </div>
      </motion.div>

      {/* Modal remains static and unaffected */}
      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setShowModal(false)}
          />
          <div className="relative bg-white max-w-3xl w-full rounded-xl shadow-2xl p-6 z-10">
            <button
              className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
              onClick={() => setShowModal(false)}
            >
              ✕
            </button>

            <h2 className="text-2xl font-bold mb-3 flex items-center gap-2">
              {quiz.title}
              <span className="ml-2 text-sm px-2 py-1 bg-indigo-100 text-indigo-600 rounded-full">
                {quiz.difficulty}
              </span>
            </h2>

            <p className="text-gray-600 mb-6">{quiz.description}</p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
              <div className="p-4 bg-gray-50 rounded-lg text-center">
                <p className="text-sm text-gray-500">Difficulty</p>
                <p className="font-semibold text-indigo-600">{quiz.difficulty}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg text-center">
                <p className="text-sm text-gray-500">Duration</p>
                <p className="font-semibold">{quiz.duration}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg text-center">
                <p className="text-sm text-gray-500">Pass Score</p>
                <p className="font-semibold">{quiz.passScore}%</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg text-center">
                <p className="text-sm text-gray-500">Questions</p>
                <p className="font-semibold">{quiz.questions}</p>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              <div className="p-4 bg-gray-50 rounded-lg">
                <h4 className="font-semibold mb-2">🎯 Target Audience</h4>
                <p className="text-sm text-gray-600">{quiz.audience}</p>
              </div>

              <div className="p-4 bg-gray-50 rounded-lg">
                <h4 className="font-semibold mb-2">📘 Topics Covered</h4>
                <div className="flex flex-wrap gap-2">
                  {quiz.topics.map((t, i) => (
                    <span
                      key={i}
                      className="px-2 py-1 text-xs bg-white border rounded-full"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-4 bg-gray-50 rounded-lg sm:col-span-2">
                <h4 className="font-semibold mb-2">✅ What You&apos;ll Learn</h4>
                <ul className="space-y-1 text-sm">
                  {quiz.learning.map((l, i) => (
                    <li key={i} className="flex items-center gap-2">
                      ✅ {l}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 rounded-lg bg-gray-200 text-gray-700"
              >
                Close
              </button>
              <button
                onClick={() => {
                  setShowModal(false);
                  setStartQuiz(true);
                }}
                className="px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700"
              >
                Start Quiz →
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
