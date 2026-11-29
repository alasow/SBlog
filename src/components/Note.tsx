export function Note({ children }: { children: React.ReactNode }) {
  return (
    <div className="my-5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-[15px] leading-7 text-amber-950 shadow-sm">
      <strong className="mr-1 font-bold text-amber-800">Note:</strong>
      {children}
    </div>
  );
}
