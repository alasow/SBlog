export function Tip({ children }: { children: React.ReactNode }) {
  return (
    <div className="my-5 rounded-lg border border-sky-200 bg-sky-50 px-4 py-3 text-[15px] leading-7 text-sky-950 shadow-sm">
      <strong className="mr-1 font-bold text-sky-800">Tip:</strong>
      {children}
    </div>
  );
}
