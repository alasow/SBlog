// components/CodeBlock.tsx
export function CodeBlock({ code }: { code: string }) {
  return (
    <pre style={{ background: "#282c34", color: "#fff", padding: "15px", borderRadius: "6px", overflowX: "auto" }}>
      <code>{code}</code>
    </pre>
  );
}