"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";

type Props = {
  data: number[];
  algorithm: "bubble-sort";
};

export default function DSAVisualizer({ data, algorithm }: Props) {
  const [arr, setArr] = useState<number[]>([...data]);
  const [highlight, setHighlight] = useState<number[]>([]);
  const [step, setStep] = useState<number>(0);
  const [pass, setPass] = useState<number>(0);

  useEffect(() => {
    if (algorithm === "bubble-sort") {
      runBubbleSort();
    }
  }, []);

  const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

  async function runBubbleSort() {
    const a = [...arr];
    let stepCount = 0;

    for (let i = 0; i < a.length; i++) {
      setPass(i + 1);
      for (let j = 0; j < a.length - i - 1; j++) {
        setHighlight([j, j + 1]);
        setStep(++stepCount);
        await delay(1200);

        if (a[j] > a[j + 1]) {
          [a[j], a[j + 1]] = [a[j + 1], a[j]];
          setArr([...a]);
          await delay(1200);
        }
      }
      await delay(1500);
    }
    setHighlight([]);
  }

  return (
    <div className="flex gap-6 mt-6">
      {/* Bars visualizer */}
      <div className="flex items-end justify-center gap-2 h-40 relative">
        {arr.map((value, i) => (
          <div key={i} className="relative flex flex-col items-center">
            <motion.div
              animate={{ height: value * 10 }}
              transition={{ duration: 0.6 }}
              className={`w-8 flex items-end justify-center text-xs rounded-md ${
                highlight.includes(i) ? "bg-red-400" : "bg-blue-400"
              }`}
            >
              {value}
            </motion.div>

            {/* Arrow indicator */}
            {highlight.includes(i) && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="text-red-500 text-lg mt-1"
              >
                ↑
              </motion.div>
            )}
          </div>
        ))}
      </div>

      {/* Side panel with step counter */}
      <div className="flex flex-col justify-center px-4 py-2 border rounded-lg bg-gray-50 text-sm shadow-md min-w-[120px]">
        <p className="font-semibold">Steps</p>
        <p>Total Steps: <span className="font-mono">{step}</span></p>
        <p>Pass: <span className="font-mono">{pass}</span></p>
        {highlight.length > 0 && (
          <p>
            Comparing:{" "}
            <span className="font-mono">
              {arr[highlight[0]]} &amp; {arr[highlight[1]]}
            </span>
          </p>
        )}
      </div>
    </div>
  );
}
