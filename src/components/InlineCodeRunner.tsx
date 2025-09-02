"use client";

import { useState } from "react";
import CodeMirror from "@uiw/react-codemirror";
import { python } from "@codemirror/lang-python";
import { oneDark } from "@codemirror/theme-one-dark";
import { EditorView } from "@codemirror/view";
import { FiArrowLeft } from "react-icons/fi"; // back arrow icon

export default function InlineCodeRunner({ initialCode }: { initialCode: string }) {
  const [code, setCode] = useState(initialCode);
  const [output, setOutput] = useState<string>("");
  const [editable, setEditable] = useState(false);

  const customTheme = EditorView.theme({
    "&": {
      backgroundColor: "transparent", // transparent to parent
      fontSize: "20px",               // set font size
    },
    ".cm-content": {
      caretColor: "white",
    },
    ".cm-gutters": {
      backgroundColor: "transparent",
      color: "#888",
      border: "none",
    },
  });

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
 const openPaizaCompiler = () => {
    // Encode the code so special characters don't break the URL
    const encodedCode = encodeURIComponent(code);

    // Open Paiza.IO in a new tab with the code prefilled
    window.open(
      `https://paiza.io/projects/new?language=python3&source_code=${encodedCode}`,
      "_blank"
    );
  };
  
  return (
    <div className="border rounded-md shadow-sm relative text-white">
      {/* Header */}
      <div className="flex justify-end gap-2 p-2" style={{ backgroundColor: "#404040" }}>
 <button
          onClick={openPaizaCompiler}
          className="text-xs px-3 py-1 rounded bg-gray-700 hover:bg-gray-600"
        >
          Open Compiler
        </button>
        <button
          onClick={() => setEditable(!editable)}
          className="text-xs px-3 py-1 rounded bg-gray-700 hover:bg-gray-600"
        >
          {editable ? "Lock" : "Edit"}
        </button>
        <button
          onClick={runCode}
          className="text-xs px-3 py-1 rounded bg-green-600 hover:bg-green-700"
        >
          ▶ Run
        </button>
      </div>

      {/* Editor */}
      <div
        className="p-3"
        style={{
          backgroundColor: "#2d2d2d",
          borderTop: "1px solid #555",
          borderBottom: "1px solid #555",
        }}
      >
        <CodeMirror
          value={code}
          height="250px"
          extensions={[python()]}
          theme={[oneDark, customTheme]}
          editable={editable}
          onChange={(value) => setCode(value)}
          basicSetup={{ lineNumbers: true, highlightActiveLineGutter: true }}
        />

        {/* Output Panel */}
      {/* Output */}
{/* Output */}
  {output && (
  <div className="relative bg-white text-black p-3 border-t border-gray-300 rounded-b-md shadow-inner">
    {/* Back arrow button in top-left */}
    <button
      onClick={() => setOutput("")}
      className="absolute top-2  right-2 opacity-75 hover:opacity-100 w-6 h-6 cursor-pointer"
      aria-label="Clear output"
    >
      {/* Inline SVG with back arrow + line */}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="25"
        viewBox="0 0 24 25"
        fill="none"
      >
        <path
          d="M17 14.1a4.12 4.12 0 00-4.18-3.6H11v5l-7-6 7-6v5h1.79A6.15 6.15 0 0119 13.71a6 6 0 01-6 6.79H7v-2h6a4 4 0 004-4.4z"
          fill="grey"
        />
      </svg>
    </button>

    {/* Output text */}
    <div
      className="mt-6 whitespace-pre-wrap"
      style={{
        fontSize: "12px",
        lineHeight: "1.5", // adds spacing between lines
        font: "inherit",   // inherit from parent
      }}
    >
      {output}
    </div>
  </div>
)}

      </div>
    </div>
  );
}
