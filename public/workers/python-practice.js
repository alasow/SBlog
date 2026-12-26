/* Python runs in a disposable worker so a long-running exercise cannot freeze the reader. */
let runtime;
self.onmessage = async (event) => {
  if (event.data.type === "init") {
    try {
      const base = "https://cdn.jsdelivr.net/pyodide/v0.23.4/full/";
      importScripts(`${base}pyodide.js`);
      runtime = await self.loadPyodide({ indexURL: base });
      self.postMessage({ type: "ready" });
    } catch (error) {
      self.postMessage({ type: "error", message: `Could not load Python: ${String(error)}` });
    }
  } else if (event.data.type === "run" && runtime) {
    let output = "";
    runtime.setStdout({ batched: (text) => { output += `${text}\n`; } });
    runtime.setStderr({ batched: (text) => { output += `${text}\n`; } });
    let scope;
    try {
      scope = runtime.runPython("dict()");
      await runtime.runPythonAsync(event.data.code, { globals: scope });
      self.postMessage({ type: "result", output: output || "(No output)" });
    } catch (error) {
      self.postMessage({ type: "result", output: output + String(error) });
    } finally {
      scope?.destroy();
    }
  }
};
