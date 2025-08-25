"use client";

import { useState, useEffect } from "react";
import CodeMirror from "@uiw/react-codemirror";
import { python } from "@codemirror/lang-python";

export default function CodeEditor({ initialCode }: { initialCode: string }) {
  const [code, setCode] = useState(initialCode);
  const [output, setOutput] = useState("");
  const [pyodide, setPyodide] = useState<any>(null);

  // Load pyodide once on mount
  useEffect(() => {
    const load = async () => {
      // @ts-ignore
      const py = await loadPyodide();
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
    } catch (err: any) {
      setOutput("❌ Error: " + err.message);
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
