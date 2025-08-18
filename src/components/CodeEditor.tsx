"use client";

import { useState } from "react";
import CodeMirror from "@uiw/react-codemirror";
import { python } from "@codemirror/lang-python";
import { java } from "@codemirror/lang-java";
import { cpp } from "@codemirror/lang-cpp";
import { html } from "@codemirror/lang-html";

type Language = "python" | "java" | "cpp" | "html";

const LANG_CONFIG: Record<Language, { id: number; default: string; ext: any }> = {
  python: {
    id: 71,
    default: `print("Hello, Python!")`,
    ext: python(),
  },
  java: {
    id: 62,
    default: `class Main {
  public static void main(String[] args) {
    System.out.println("Hello, Java!");
  }
}`,
    ext: java(),
  },
  cpp: {
    id: 54,
    default: `#include <iostream>
using namespace std;
int main() {
  cout << "Hello, C++!" << endl;
  return 0;
}`,
    ext: cpp(),
  },
  html: {
    id: 93, // HTML (JS in Judge0), but we will render iframe
    default: `<!DOCTYPE html>
<html>
  <body>
    <h1>Hello, HTML!</h1>
  </body>
</html>`,
    ext: html(),
  },
};

export default function MultiLangRunner() {
  const [lang, setLang] = useState<Language>("python");
  const [code, setCode] = useState(LANG_CONFIG["python"].default);
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);

  const runCode = async () => {
    if (lang === "html") {
      setOutput(code); // Render HTML directly
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("https://judge0-ce.p.rapidapi.com/submissions?base64_encoded=false&wait=true", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-rapidapi-host": "judge0-ce.p.rapidapi.com",
          "x-rapidapi-key": "YOUR_RAPIDAPI_KEY" // ⚡ Get free key from RapidAPI
        },
        body: JSON.stringify({
          source_code: code,
          language_id: LANG_CONFIG[lang].id,
        }),
      });
      const data = await res.json();
      setOutput(data.stdout || data.stderr || data.compile_output || "No output");
    } catch (err: any) {
      setOutput("❌ Error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto border rounded-lg shadow bg-white">
      {/* Tabs */}
      <div className="flex border-b bg-gray-100">
        {(["python", "java", "cpp", "html"] as Language[]).map((l) => (
          <button
            key={l}
            className={`px-4 py-2 text-sm font-medium ${
              lang === l ? "bg-white border-b-2 border-blue-500" : "text-gray-600"
            }`}
            onClick={() => {
              setLang(l);
              setCode(LANG_CONFIG[l].default);
              setOutput("");
            }}
          >
            {l.toUpperCase()}
          </button>
        ))}
      </div>

      {/* Editor */}
      <div className="p-2">
        <CodeMirror
          value={code}
          height="250px"
          theme="dark"
          extensions={[LANG_CONFIG[lang].ext]}
          onChange={(val) => setCode(val)}
        />
      </div>

      {/* Run Button */}
      <div className="p-2 flex justify-between items-center">
        <button
          className="px-4 py-2 bg-blue-600 text-white rounded"
          onClick={runCode}
          disabled={loading}
        >
          {loading ? "⏳ Running..." : "▶ Run Code"}
        </button>
      </div>

      {/* Output */}
      <div className="p-2 border-t bg-gray-50 min-h-[100px]">
        <h3 className="font-semibold mb-2">Output:</h3>
        {lang === "html" ? (
          <iframe
            srcDoc={output}
            className="w-full h-64 border rounded"
            title="HTML Output"
          />
        ) : (
          <pre className="bg-black text-green-400 p-2 rounded whitespace-pre-wrap">
            {output}
          </pre>
        )}
      </div>
    </div>
  );
}
