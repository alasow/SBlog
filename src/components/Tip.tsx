export function Tip({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        margin: "12px 20px",  // vertical margin + horizontal padding from edges
        padding: "10px",
        background: "#d0f0fd",
        borderLeft: "4px solid #0caadc",
        borderRadius: "6px",
        boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
      }}
    >
      <strong>Tip: </strong> {children}
    </div>
  );
}