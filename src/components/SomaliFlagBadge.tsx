export default function SomaliFlagBadge() {
  return (
    <div
      className="-mr-2 ml-1 hidden items-end py-0.5 lg:flex"
      aria-label="Somali flag"
    >
      <div className="relative h-11 w-1.5 rounded-full bg-gradient-to-b from-slate-100 via-slate-500 to-slate-900 shadow-sm">
        <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-slate-200 ring-1 ring-slate-500" />
        <span className="absolute left-full top-2 h-1 w-2 rounded-r bg-slate-500" />
      </div>
      <div className="relative mb-[13px] ml-1 h-7 w-11 origin-left overflow-hidden rounded-r-[4px] border-l border-sky-200 bg-[#4189dd] shadow-md ring-1 ring-sky-300 animate-[somaliFlagFlutter_2.4s_ease-in-out_infinite]">
        <div className="absolute inset-0 animate-[somaliFlagWave_2.8s_ease-in-out_infinite] bg-[linear-gradient(90deg,rgba(255,255,255,0.2),transparent_30%,rgba(255,255,255,0.14)_54%,transparent_76%)]" />
        <div className="absolute inset-0 grid place-items-center">
          <svg
            viewBox="0 0 100 100"
            className="h-4 w-4 animate-[somaliStarPulse_2.8s_ease-in-out_infinite] fill-white drop-shadow-sm"
            aria-hidden="true"
          >
            <path d="M50 6 61.8 37.3 95 38.7 69 59.8 78 92 50 73.8 22 92 31 59.8 5 38.7 38.2 37.3 50 6Z" />
          </svg>
        </div>
      </div>
    </div>
  );
}
