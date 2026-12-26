"use client";

import { useEffect, useRef, useState } from "react";
import { Code2, Play, RotateCcw, Square } from "lucide-react";

export default function PythonPractice({ initialCode, title }: { initialCode: string; title: string }) {
  const [code, setCode] = useState(initialCode);
  const [output, setOutput] = useState("");
  const [phase, setPhase] = useState<"idle" | "loading" | "running" | "ready">("idle");
  const worker = useRef<Worker | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingCode = useRef("");

  function clearTimer() { if (timer.current) clearTimeout(timer.current); timer.current = null; }
  function stop() {
    clearTimer();
    worker.current?.terminate();
    worker.current = null;
    setPhase("idle");
  }
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
    worker.current?.terminate();
  }, []);

  function execute() {
    clearTimer();
    setPhase("running");
    worker.current?.postMessage({ type: "run", code: pendingCode.current });
    timer.current = setTimeout(() => { stop(); setOutput("Execution timed out. Check for an infinite loop and try again."); }, 15000);
  }
  function run() {
    pendingCode.current = code;
    setOutput("");
    if (worker.current && phase === "ready") { execute(); return; }
    setPhase("loading");
    const instance = new Worker("/workers/python-practice.js");
    worker.current = instance;
    instance.onmessage = (event: MessageEvent<{ type: string; output?: string; message?: string }>) => {
      if (event.data.type === "ready") execute();
      if (event.data.type === "result") { clearTimer(); setOutput(event.data.output ?? ""); setPhase("ready"); }
      if (event.data.type === "error") { stop(); setOutput(event.data.message ?? "Python could not be loaded."); }
    };
    instance.onerror = () => { stop(); setOutput("Python could not be started. Check your internet connection and try again."); };
    timer.current = setTimeout(() => { stop(); setOutput("Python could not load in time. Check your connection and try again."); }, 90000);
    instance.postMessage({ type: "init" });
  }
  const busy = phase === "loading" || phase === "running";
  return <section className="my-7 overflow-hidden rounded-lg border border-[#d9e3f1] bg-white shadow-sm" aria-label={title}>
    <div className="flex items-center gap-2 border-b border-[#d9e3f1] bg-[#f1f4ff] px-4 py-3"><Code2 className="h-5 w-5 text-[#373dbb]" aria-hidden="true" /><h3 className="text-base font-semibold text-[#172033]">{title}</h3></div>
    <label className="block"><span className="sr-only">Editable Python code</span><textarea value={code} onChange={(event) => setCode(event.target.value)} spellCheck={false} autoCapitalize="off" rows={8} className="block w-full resize-y bg-[#101a2e] p-4 font-mono text-sm leading-6 text-[#e7efff] outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#8190f0]" /></label>
    <div className="flex flex-wrap items-center gap-2 border-t border-[#d9e3f1] px-4 py-3">
      <button type="button" onClick={busy ? stop : run} className="inline-flex min-h-9 items-center gap-2 rounded-md bg-[#373dbb] px-3 text-sm font-semibold text-white hover:bg-[#2e34a4]">{busy ? <Square className="h-4 w-4" /> : <Play className="h-4 w-4" />}{phase === "loading" ? "Cancel loading" : phase === "running" ? "Stop" : "Run Python"}</button>
      <button type="button" onClick={() => { stop(); setCode(initialCode); setOutput(""); }} className="inline-flex min-h-9 items-center gap-2 rounded-md border border-[#d9e3f1] px-3 text-sm font-medium text-[#53627a] hover:bg-[#f5f7fc]"><RotateCcw className="h-4 w-4" />Reset</button>
      <span className="text-xs text-[#65748b]" role="status">{phase === "loading" ? "Loading Python runtime…" : phase === "running" ? "Running…" : "Runs in your browser"}</span>
    </div>
    <div className="border-t border-[#d9e3f1] bg-[#f8faff] px-4 py-3"><p className="text-xs font-semibold text-[#53627a]">Output</p><pre aria-live="polite" className="mt-1 overflow-x-auto whitespace-pre-wrap text-sm text-[#172033]">{output || "Run the code to see its output."}</pre></div>
  </section>;
}
