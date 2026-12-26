export default function WorkspaceRouteLoading({ title }: { title: string }) {
  return (
    <main aria-busy="true" aria-label={`Loading ${title}`} className="min-h-screen bg-[#f5f7fc] text-[#172033]">
      <header className="flex min-h-14 items-center justify-between border-b border-[#dce4ef] bg-white px-5 sm:px-7">
        <span className="h-7 w-28 animate-pulse rounded bg-[#e8edf5]" />
        <span className="h-8 w-32 animate-pulse rounded bg-[#edf1f7]" />
      </header>
      <div className="flex min-h-11 items-center gap-2 border-b border-[#dbe3ef] bg-[#f5f7fc] px-5 sm:px-7">
        <span className="h-3 w-20 animate-pulse rounded bg-[#e2e8f0]" />
        <span className="h-3 w-24 animate-pulse rounded bg-[#e2e8f0]" />
        <span className="sr-only">Loading {title}…</span>
      </div>
      <div className="mx-auto grid max-w-[1600px] lg:mx-5 lg:grid-cols-[255px_minmax(0,1fr)]">
        <aside className="hidden min-h-[calc(100vh-100px)] border-r-2 border-[#c5ddd6] bg-[#eef7f4] p-5 lg:block">
          <div className="mb-7 h-3 w-36 animate-pulse rounded bg-[#d9e8e3]" />
          <div className="grid gap-3">{Array.from({ length: 5 }, (_, index) => <div key={index} className="h-10 animate-pulse rounded-md bg-[#e3efeb]" />)}</div>
        </aside>
        <section className="min-w-0 bg-white px-5 py-7 sm:px-8">
          <p className="text-xs font-medium text-[#697793]">Loading workspace</p>
          <h1 className="mt-1 text-xl font-semibold">{title}</h1>
          <div className="mt-2 h-4 w-64 max-w-full animate-pulse rounded bg-[#edf1f7]" />
          <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }, (_, index) => <div key={index} className="h-64 animate-pulse rounded-lg border border-[#e3e8f0] bg-[#fafbfd]" />)}
          </div>
        </section>
      </div>
    </main>
  );
}
