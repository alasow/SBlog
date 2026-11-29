// components/CodeBlock.tsx
export function CodeBlock({ code }: { code: string }) {
  return (
    <pre className="my-5 overflow-x-auto rounded-xl border border-slate-800 bg-slate-950 p-4 text-sm leading-7 text-slate-100 shadow-sm">
      <code>{code}</code>
    </pre>
  );
}
