"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Button from "@/components/ui/button"; // ✅ use your custom Button

type Step = {
  code: string;
  variable: string;
  value: number | string | number[] | Set<number>;
  type: string;
};

const steps: Step[] = [
  { code: "x = 5", variable: "x", value: 5, type: "int" },
  { code: 'x = "Hello"', variable: "x", value: "Hello", type: "str" },
  { code: "x = 3.14", variable: "x", value: 3.14, type: "float" },
  { code: "x = True", variable: "x", value: "True", type: "bool" },
  { code: "x = [1, 2, 3, 4]", variable: "x", value: [1, 2, 3, 4], type: "list" },
  { code: "x = {1, 2, 3, 4}", variable: "x", value: new Set([1, 2, 3, 4]), type: "set" },
  { code: "x = (1, 2, 3, 4)", variable: "x", value: [1, 2, 3, 4], type: "tuple" },
];

export default function VariableVisualizer() {
  const [current, setCurrent] = useState(0);

  const nextStep = () => {
    if (current < steps.length - 1) setCurrent((c) => c + 1);
  };

  const prevStep = () => {
    if (current > 0) setCurrent((c) => c - 1);
  };

  const step = steps[current];
  const displayValue = step.value instanceof Set
    ? `{${[...step.value].join(", ")}}`
    : String(step.value);

  return (
    <div className="my-6 p-4 border rounded-xl shadow-sm bg-white dark:bg-gray-900">
      <h3 className="text-lg font-semibold mb-2">🔎 Variable Visualizer</h3>

      {/* Step Code */}
      <pre className="bg-gray-100 dark:bg-gray-800 p-3 rounded text-sm mb-4">
        {step.code}
      </pre>

      <div className="flex items-center gap-4 flex-wrap">
        {/* Variable box */}
        <motion.div
          key={current}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center w-32 h-32 rounded-lg bg-blue-100 dark:bg-blue-800 border border-blue-400 p-2"
        >
          <span className="font-bold">{step.variable}</span>
          <span className="text-sm">
            {displayValue}
          </span>
          <span className="text-xs text-gray-600 dark:text-gray-300">{step.type}</span>
        </motion.div>

        {/* Arrow */}
        <ArrowRight className="w-6 h-6 text-gray-600 dark:text-gray-300" />

        {/* Memory cell */}
        <motion.div
          key={`${step.value}-${step.type}`}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center justify-center w-36 h-32 rounded-lg bg-green-100 dark:bg-green-800 border border-green-400 p-2"
        >
          <span className="font-bold">Value</span>
          <span className="text-sm">
            {displayValue}
          </span>
          <span className="text-xs text-gray-600 dark:text-gray-300">({step.type})</span>
        </motion.div>
      </div>

      {/* Controls */}
      <div className="flex justify-between items-center mt-4">
        <Button onClick={prevStep} disabled={current === 0} variant="outline" size="sm">
          ◀ Previous
        </Button>

        <span className="text-sm text-gray-600 dark:text-gray-300">
          Step {current + 1} / {steps.length}
        </span>

        <Button onClick={nextStep} disabled={current === steps.length - 1} size="sm">
          Next ▶
        </Button>
      </div>
    </div>
  );
}
