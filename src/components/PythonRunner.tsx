"use client";

import { useState, useEffect } from "react";

type PythonRunnerProps = {
  code: string;
};

export function PythonRunner({ code }: PythonRunnerProps) {
  const [pyodide, setPyodide] = useState<any>(null);
  const [codeText, setCodeText] = useState<string>(code);
  const [output, setOutput] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    async function loadPyodideAndRun() {
      setLoading(true);
      const pyodideModule = await (window as any).loadPyodide({
        indexURL: "https://cdn.jsdelivr.net/pyodide/v0.23.4/full/",
      });
      setPyodide(pyodideModule);
      setLoading(false);
    }

    if (!(window as any).loadPyodide) {
      const script = document.createElement("script");
      script.src = "https://cdn.jsdelivr.net/pyodide/v0.23.4/full/pyodide.js";
      script.onload = loadPyodideAndRun;
      document.body.appendChild(script);
    } else {
      loadPyodideAndRun();
    }
  }, []);

  async function runCode() {
    if (!pyodide) return;
    setRunning(true);
    setOutput("⏳ Running...");
    try {
      pyodide.runPython(`
import sys
from io import StringIO
sys.stdout = StringIO()
sys.stderr = sys.stdout
`);
      await pyodide.runPythonAsync(codeText);
      const captured = pyodide.runPython("sys.stdout.getvalue()");
      setOutput(captured || "(No output)");
    } catch (err: any) {
      setOutput(err.message);
    } finally {
      setRunning(false);
    }
  }

  // Open the current code in an online Python compiler
  function openOnlineCompiler() {
    const url = `https://www.online-python.com/?code=${encodeURIComponent(codeText)}`;
    window.open(url, "_blank");
  }

  return (
    <div className="my-4 border rounded overflow-hidden shadow-sm relative bg-gray-900">
      {/* Header */}
      <div className="flex justify-between items-center bg-gray-800 text-white px-3 py-2">
        <span className="font-semibold">Python</span>
        <div className="flex gap-2">
          <button
            onClick={runCode}
            disabled={loading || running}
            className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700 disabled:opacity-50"
          >
            {loading ? "Loading..." : running ? "Running..." : "Run ▶"}
          </button>
          <button
            onClick={openOnlineCompiler}
            className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
            title="Open in Online Compiler"
          >
            🌐 Open Online
          </button>
        </div>
      </div>

      {/* Code textarea */}
      <textarea
        value={codeText}
        onChange={(e) => setCodeText(e.target.value)}
        className="bg-transparent text-gray-100 p-4 w-full h-56 font-mono text-sm resize-none outline-none"
      />

      {/* Output panel */}
      <div className="bg-white text-black p-3 font-mono text-sm whitespace-pre-wrap border-t border-gray-300 relative rounded-b min-h-[100px]">
        <div className="flex justify-end mb-2">
          <button
            onClick={() => setOutput("")}
            className="text-gray-600 hover:text-gray-900 text-sm"
            title="Clear output"
          >
            ✖ Clear
          </button>
        </div>
        <pre className="whitespace-pre-wrap">{output}</pre>
      </div>
    </div>
  );
}
