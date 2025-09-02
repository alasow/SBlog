"use client";

import { useState } from "react";

export default function InlineCodeRunner({ initialCode }: { initialCode: string }) {
  const [code, setCode] = useState(initialCode);
  const [output, setOutput] = useState<string>("");
  const [editable, setEditable] = useState(false);

  async function runCode() {
    setOutput("⏳ Running...");
    try {
      const res = await fetch("https://emkc.org/api/v2/piston/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          language: "python",
          version: "3.10.0",
          files: [{ content: code }],
        }),
      });
      const data = await res.json();
      setOutput(data.run.output || "✅ No output");
    } catch (err) {
      setOutput("❌ Error running code");
    }
  }

  return (
    <div className="my-4 border rounded-md p-2 bg-white shadow-sm">
      {/* Buttons top-right */}
      <div className="flex justify-end gap-2 mb-2">
        <button
          onClick={() => setEditable(!editable)}
          className="px-2 py-1 text-xs rounded-md bg-gray-200 hover:bg-gray-300"
        >
          {editable ? "Lock" : "Edit"}
        </button>
        <button
          onClick={runCode}
          className="px-2 py-1 text-xs rounded-md bg-blue-600 text-white hover:bg-blue-700"
        >
          ▶ Run
        </button>
      </div>

      {/* Code Block or Textarea */}
      {editable ? (
        <textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className="w-full font-mono text-sm p-2 rounded-md border bg-gray-900 text-white h-32"
        />
      ) : (
        <pre className="bg-gray-900 text-white text-sm p-2 rounded-md overflow-x-auto">
          {code}
        </pre>
      )}

      {/* Output */}
      {output && (
        <div className="mt-2 bg-black text-green-400 text-xs font-mono p-2 rounded-md whitespace-pre-wrap">
          {output}
        </div>
      )}
    </div>
  );
}
