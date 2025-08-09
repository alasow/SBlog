export function Note({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        margin: "12px 20px",  // vertical margin + horizontal padding from edges
        padding: "10px",
        background: "#fff3cd",
        borderLeft: "4px solid #ffecb5",
        borderRadius: "6px",
        boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
      }}
    >
      <strong>Note: </strong> {children}
    </div>
  );
}