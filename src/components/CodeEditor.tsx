"use client";

import { useState, useEffect } from "react";
import CodeMirror from "@uiw/react-codemirror";
import { python } from "@codemirror/lang-python";

type PyodideApi = {
  setStdout(options: { batched: (message: string) => void }): void;
  runPython(code: string): unknown;
  runPythonAsync(code: string): Promise<unknown>;
};

declare global {
  interface Window {
    loadPyodide?: (options?: { indexURL?: string }) => Promise<PyodideApi>;
  }
}

export default function CodeEditor({ initialCode }: { initialCode: string }) {
  const [code, setCode] = useState(initialCode);
  const [output, setOutput] = useState("");
  const [pyodide, setPyodide] = useState<PyodideApi | null>(null);

  // Load pyodide once on mount
  useEffect(() => {
    const load = async () => {
      const py = await window.loadPyodide?.();
      if (!py) {
        setOutput("Python runtime could not be loaded.");
        return;
      }
      setPyodide(py);
    };
    load();
  }, []);

  const runCode = async () => {
    if (!pyodide) {
      setOutput("⏳ Loading Python...");
      return;
    }
    try {
      let stdout = "";
      // Redirect stdout
      pyodide.setStdout({
        batched: (msg: string) => {
          stdout += msg + "\n";
        },
      });
      pyodide.runPython(code);
      setOutput(stdout || "✅ Code ran with no output.");
    } catch (err: unknown) {
      setOutput("❌ Error: " + (err instanceof Error ? err.message : String(err)));
    }
  };

  return (
    <div className="my-6 border rounded-lg shadow p-4 bg-white">
      <CodeMirror
        value={code}
        height="200px"
        extensions={[python()]}
        theme="dark"
        onChange={(val) => setCode(val)}
      />
      <button
        className="mt-3 px-3 py-1 bg-blue-600 text-white rounded"
        onClick={runCode}
      >
        ▶ Run Code
      </button>
      {output && (
        <pre className="mt-3 bg-gray-100 p-2 rounded whitespace-pre-wrap">
          {output}
        </pre>
      )}
    </div>
  );
}
