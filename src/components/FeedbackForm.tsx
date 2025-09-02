"use client";

import { useState } from "react";
import { motion } from "framer-motion";

const emojis = [
  { label: "Poor", icon: "😞", type: "negative" },
  { label: "Fair", icon: "😐", type: "negative" },
  { label: "Good", icon: "🙂", type: "positive" },
  { label: "Great", icon: "😃", type: "positive" },
  { label: "Excellent", icon: "😍", type: "positive" },
];

const negativeCategories = [
  "Content Issues",
  "Technical Problems",
  "Poor Experience",
  "Missing Features",
  "Navigation Issues",
  "Others",
];

const positiveCategories = [
  "Content Quality",
  "User Experience",
  "Design & Layout",
  "Ease of Use",
  "Features",
  "Others",
];

export default function FeedbackForm() {
  const [rating, setRating] = useState<string | null>(null);
  const [category, setCategory] = useState<string | null>(null);
  const [comment, setComment] = useState("");

  const handleSubmit = () => {
    const feedbackData = { rating, category, comment };
    console.log("Submitted Feedback:", feedbackData);
    alert("Thank you for your feedback!");
    setRating(null);
    setCategory(null);
    setComment("");
  };

  // Determine which set of categories to show
  const selectedEmoji = emojis.find((e) => e.label === rating);
  const categoryOptions =
    selectedEmoji?.type === "negative"
      ? negativeCategories
      : selectedEmoji?.type === "positive"
      ? positiveCategories
      : [];

  return (
    <div className="max-w-md mx-auto p-6 rounded-2xl shadow-lg bg-white text-center space-y-6">
      <h3 className="text-lg font-semibold">Was this helpful?</h3>

      {/* Emoji Tabs */}
      <div className="flex justify-between">
        {emojis.map((e, idx) => (
          <motion.button
            key={idx}
            onClick={() => {
              setRating(e.label);
              setCategory(null); // reset category when switching
            }}
            whileTap={{ scale: 0.9 }}
            className={`flex flex-col items-center text-sm font-medium px-2 py-1 rounded-lg transition-colors
              ${
                rating === e.label
                  ? "text-indigo-600 font-bold"
                  : "text-gray-500"
              }`}
          >
            <span className="text-2xl">{e.icon}</span>
            {e.label}
          </motion.button>
        ))}
      </div>

      {/* Dynamic Categories */}
      {rating && (
        <div>
          <h4 className="text-md font-semibold mb-3">
            {selectedEmoji?.type === "negative"
              ? "What can we do better?"
              : "Great! Tell us more"}
          </h4>
          <div className="grid grid-cols-2 gap-2">
            {categoryOptions.map((c, idx) => (
              <button
                key={idx}
                onClick={() => setCategory(c)}
                className={`px-3 py-2 rounded-lg border text-sm transition-colors
                  ${
                    category === c
                      ? "bg-indigo-100 border-indigo-500 text-indigo-700"
                      : "bg-gray-50 border-gray-300 text-gray-600"
                  }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Comment Box */}
      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder={
          selectedEmoji?.type === "negative"
            ? "Please share your thoughts..."
            : "We’d love to hear what you liked most..."
        }
        className="w-full p-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
        rows={3}
      />

      {/* Submit Button */}
      <button
        onClick={handleSubmit}
        disabled={!rating || !category}
        className="w-full py-2 rounded-lg bg-indigo-600 text-white font-semibold disabled:opacity-50"
      >
        Send Feedback
      </button>
    </div>
  );
}
