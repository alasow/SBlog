"use client";

import { useState } from "react";

type QuizQuestion = {
  question: string;
  options: string[];
  answerIndex: number;
};

export function Quiz({ questions }: { questions: QuizQuestion[] }) {
  const [selected, setSelected] = useState<number | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const [lastResult, setLastResult] = useState<string | null>(null);

  const current = questions[0]; // demo with one question

  const handleSubmit = () => {
    if (selected === null) return;
    if (selected === current.answerIndex) {
      setLastResult("Correct! 🎉");
    } else {
      setLastResult(`Wrong! The correct answer is "${current.options[current.answerIndex]}".`);
    }
    setShowAnswer(true);
  };

  const handleChange = (index: number) => {
    setSelected(index);
    setShowAnswer(false);
    setLastResult(null);
  };

  return (
    <div style={{ marginTop: 24 }}>
      <h3>{current.question}</h3>
      <ul style={{ listStyle: "none", paddingLeft: 0 }}>
        {current.options.map((opt, i) => (
          <li key={i} style={{ marginBottom: 8 }}>
            <label style={{ cursor: "pointer" }}>
              <input
                type="radio"
                name="quiz"
                value={i}
                checked={selected === i}
                onChange={() => handleChange(i)}
              />{" "}
              {opt}
            </label>
          </li>
        ))}
      </ul>
      <button onClick={handleSubmit} disabled={selected === null}>
        Submit
      </button>

      {showAnswer && lastResult && (
        <div
          style={{
            marginTop: 12,
            fontWeight: "bold",
            color: lastResult.startsWith("Correct") ? "green" : "red",
          }}
        >
          {lastResult}
        </div>
      )}
    </div>
  );
}
