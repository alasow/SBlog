"use client";

import { useEffect, useState } from "react";
import CodeMirror from "@uiw/react-codemirror";
import { python } from "@codemirror/lang-python";
import { oneDark } from "@codemirror/theme-one-dark";

export default function PythonEditor({
  initialCode = `print("Hello, Sarmad!")`,
}: {
  initialCode?: string;
}) {
  const [pyodide, setPyodide] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [output, setOutput] = useState("");
  const [code, setCode] = useState(initialCode);

  useEffect(() => {
    let cancelled = false;

    async function loadPyodideScript() {
      if ((window as any).loadPyodide) {
        const py = await (window as any).loadPyodide({
          indexURL: "https://cdn.jsdelivr.net/pyodide/v0.24.1/full/",
        });
        if (!cancelled) {
          setPyodide(py);
          setLoading(false);
        }
        return;
      }

      const script = document.createElement("script");
      script.src = "https://cdn.jsdelivr.net/pyodide/v0.24.1/full/pyodide.js";
      script.onload = async () => {
        const py = await (window as any).loadPyodide({
          indexURL: "https://cdn.jsdelivr.net/pyodide/v0.24.1/full/",
        });
        if (!cancelled) {
          setPyodide(py);
          setLoading(false);
        }
      };
      script.onerror = () => console.error("Failed to load Pyodide script");
      document.body.appendChild(script);
    }

    loadPyodideScript();

    return () => {
      cancelled = true;
    };
  }, []);

  const runCode = async () => {
    if (!pyodide) {
      setOutput("Pyodide is still loading…");
      return;
    }

    try {
      // Redirect stdout
      pyodide.runPython(`
import sys
from js import console
class StdoutCatcher:
    def __init__(self):
        self.content = ""
    def write(self, s):
        self.content += s
    def flush(self):
        pass
sys.stdout = StdoutCatcher()
      `);

      await pyodide.runPythonAsync(code);

      // Get captured output
      const captured = pyodide.runPython("sys.stdout.content");
      setOutput(captured ?? "");
    } catch (err: any) {
      setOutput(err.toString());
    }
  };

  return (
    <div className="my-6">
      <CodeMirror
        value={code}
        height="200px"
        extensions={[python()]}
        theme={oneDark}
        onChange={(value) => setCode(value)}
      />
      <button
        onClick={runCode}
        disabled={loading}
        className={`mt-2 px-4 py-2 rounded text-white ${
          loading ? "bg-gray-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700"
        }`}
      >
        {loading ? "Loading Pyodide…" : "Run"}
      </button>
      <pre className="mt-2 p-2 bg-gray-100 rounded min-h-[50px]">{output}</pre>
    </div>
  );
}
